// Tailwind CSS Converter
import { getFills, getStrokes, getEffects, roundTo, rgbToHex, camelCase } from './utils';

export function convertToTailwind(node: SceneNode): string {
  const classes = extractTailwindClasses(node);
  const customStyles = extractCustomStyles(node);

  let output = `<!-- ${node.name} -->\n`;
  output += `<div class="${classes.join(' ')}"`;

  if (customStyles.length > 0) {
    output += ` style="${customStyles.join('; ')}"`;
  }

  output += `>`;

  // Add content for text nodes
  if (node.type === 'TEXT') {
    const textNode = node as TextNode;
    output += `\n  ${textNode.characters}`;
  }

  // Add children
  if ('children' in node && node.children.length > 0) {
    output += '\n';
    node.children.forEach(child => {
      const childCode = convertToTailwind(child);
      output += childCode.split('\n').map(line => '  ' + line).join('\n') + '\n';
    });
  }

  output += `</div>`;

  return output;
}

function extractTailwindClasses(node: SceneNode): string[] {
  const classes: string[] = [];

  // Position (relative for most cases)
  classes.push('relative');

  // Dimensions
  if ('width' in node && 'height' in node) {
    const width = roundTo(node.width);
    const height = roundTo(node.height);

    // Use standard Tailwind classes when possible
    const tailwindSizes: { [key: number]: string } = {
      16: 'w-4 h-4',
      24: 'w-6 h-6',
      32: 'w-8 h-8',
      48: 'w-12 h-12',
      64: 'w-16 h-16',
      96: 'w-24 h-24',
    };

    if (width === height && tailwindSizes[width]) {
      classes.push(...tailwindSizes[width].split(' '));
    } else {
      // Custom dimensions will be added to style attribute
    }
  }

  // Display and Layout
  if ('layoutMode' in node && node.layoutMode !== 'NONE') {
    classes.push('flex');

    if (node.layoutMode === 'HORIZONTAL') {
      classes.push('flex-row');
    } else if (node.layoutMode === 'VERTICAL') {
      classes.push('flex-col');
    }

    // Alignment
    if ('primaryAxisAlignItems' in node) {
      const alignMap: { [key: string]: string } = {
        'MIN': 'justify-start',
        'CENTER': 'justify-center',
        'MAX': 'justify-end',
        'SPACE_BETWEEN': 'justify-between',
      };
      if (alignMap[node.primaryAxisAlignItems]) {
        classes.push(alignMap[node.primaryAxisAlignItems]);
      }
    }

    if ('counterAxisAlignItems' in node) {
      const alignMap: { [key: string]: string } = {
        'MIN': 'items-start',
        'CENTER': 'items-center',
        'MAX': 'items-end',
      };
      if (alignMap[node.counterAxisAlignItems]) {
        classes.push(alignMap[node.counterAxisAlignItems]);
      }
    }

    // Gap/Spacing
    if ('itemSpacing' in node) {
      const gap = roundTo(node.itemSpacing / 4); // Tailwind uses 4px units
      const gapMap: { [key: number]: string } = {
        0: 'gap-0', 1: 'gap-1', 2: 'gap-2', 3: 'gap-3', 4: 'gap-4',
        6: 'gap-6', 8: 'gap-8', 12: 'gap-12', 16: 'gap-16',
      };
      classes.push(gapMap[gap] || `gap-[${node.itemSpacing}px]`);
    }

    // Padding
    if ('paddingLeft' in node && 'paddingRight' in node && 'paddingTop' in node && 'paddingBottom' in node) {
      const pl = node.paddingLeft / 4;
      const pr = node.paddingRight / 4;
      const pt = node.paddingTop / 4;
      const pb = node.paddingBottom / 4;

      if (pl === pr && pt === pb && pl === pt) {
        // Equal padding on all sides
        const pMap: { [key: number]: string } = {
          0: 'p-0', 1: 'p-1', 2: 'p-2', 3: 'p-3', 4: 'p-4',
          6: 'p-6', 8: 'p-8', 12: 'p-12', 16: 'p-16',
        };
        classes.push(pMap[pl] || `p-[${node.paddingLeft}px]`);
      } else {
        // Individual padding
        if (pl === pr) {
          classes.push(`px-[${node.paddingLeft}px]`);
        } else {
          classes.push(`pl-[${node.paddingLeft}px]`);
          classes.push(`pr-[${node.paddingRight}px]`);
        }
        if (pt === pb) {
          classes.push(`py-[${node.paddingTop}px]`);
        } else {
          classes.push(`pt-[${node.paddingTop}px]`);
          classes.push(`pb-[${node.paddingBottom}px]`);
        }
      }
    }
  }

  // Background color
  if ('fills' in node && node.fills !== figma.mixed) {
    const fills = node.fills as ReadonlyArray<Paint>;
    if (fills.length > 0 && fills[0].type === 'SOLID') {
      const color = getFills(node);
      if (color !== 'transparent') {
        // Add custom color
        classes.push(`bg-[${color}]`);
      }
    }
  }

  // Border
  if ('strokes' in node && node.strokes !== figma.mixed) {
    const strokes = node.strokes as ReadonlyArray<Paint>;
    if (strokes.length > 0) {
      const borderColor = getStrokes(node);
      if (borderColor !== 'transparent') {
        classes.push('border');
        classes.push(`border-[${borderColor}]`);

        if ('strokeWeight' in node && typeof node.strokeWeight === 'number') {
          const weight = roundTo(node.strokeWeight);
          if (weight !== 1) {
            classes.push(`border-[${weight}px]`);
          }
        }
      }
    }
  }

  // Border radius
  if ('cornerRadius' in node && typeof node.cornerRadius === 'number') {
    const radius = roundTo(node.cornerRadius / 4);
    const radiusMap: { [key: number]: string } = {
      0: 'rounded-none',
      1: 'rounded-sm',
      2: 'rounded',
      3: 'rounded-md',
      4: 'rounded-lg',
      6: 'rounded-xl',
      12: 'rounded-3xl',
    };
    classes.push(radiusMap[radius] || `rounded-[${node.cornerRadius}px]`);
  }

  // Opacity
  if ('opacity' in node && node.opacity !== 1) {
    const opacity = Math.round(node.opacity * 100);
    classes.push(`opacity-${opacity}`);
  }

  // Text properties
  if (node.type === 'TEXT') {
    const textNode = node as TextNode;

    // Font size
    if (textNode.fontSize !== figma.mixed) {
      const fontSize = textNode.fontSize as number;
      const sizeMap: { [key: number]: string } = {
        12: 'text-xs',
        14: 'text-sm',
        16: 'text-base',
        18: 'text-lg',
        20: 'text-xl',
        24: 'text-2xl',
        30: 'text-3xl',
        36: 'text-4xl',
        48: 'text-5xl',
      };
      classes.push(sizeMap[fontSize] || `text-[${fontSize}px]`);
    }

    // Font weight
    if (textNode.fontWeight !== figma.mixed) {
      const weight = textNode.fontWeight as number;
      const weightMap: { [key: number]: string } = {
        100: 'font-thin',
        200: 'font-extralight',
        300: 'font-light',
        400: 'font-normal',
        500: 'font-medium',
        600: 'font-semibold',
        700: 'font-bold',
        800: 'font-extrabold',
        900: 'font-black',
      };
      classes.push(weightMap[weight] || 'font-normal');
    }

    // Text alignment
    const alignMap: { [key: string]: string } = {
      'LEFT': 'text-left',
      'CENTER': 'text-center',
      'RIGHT': 'text-right',
      'JUSTIFIED': 'text-justify',
    };
    if (alignMap[textNode.textAlignHorizontal]) {
      classes.push(alignMap[textNode.textAlignHorizontal]);
    }

    // Text color
    if (textNode.fills !== figma.mixed) {
      const fills = textNode.fills as ReadonlyArray<Paint>;
      if (fills.length > 0 && fills[0].type === 'SOLID') {
        const color = getFills(textNode);
        if (color !== 'transparent') {
          classes.push(`text-[${color}]`);
        }
      }
    }
  }

  // Shadow effects
  if ('effects' in node) {
    const effects = getEffects(node);
    effects.forEach(effect => {
      if (effect.type === 'DROP_SHADOW') {
        // Tailwind shadow classes
        classes.push('shadow-lg');
      }
    });
  }

  return classes;
}

function extractCustomStyles(node: SceneNode): string[] {
  const styles: string[] = [];

  // Custom width and height
  if ('width' in node && 'height' in node) {
    const width = roundTo(node.width);
    const height = roundTo(node.height);

    // Only add if not standard Tailwind size
    if (!(width === height && [16, 24, 32, 48, 64, 96].includes(width))) {
      styles.push(`width: ${width}px`);
      styles.push(`height: ${height}px`);
    }
  }

  // Transform for rotation
  if ('rotation' in node && node.rotation !== 0) {
    styles.push(`transform: rotate(${roundTo(node.rotation)}deg)`);
  }

  // Custom shadows
  if ('effects' in node) {
    const effects = getEffects(node);
    const shadows = effects
      .filter(effect => effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW')
      .map(effect => {
        const x = 'offset' in effect ? roundTo(effect.offset.x) : 0;
        const y = 'offset' in effect ? roundTo(effect.offset.y) : 0;
        const blur = 'radius' in effect ? roundTo(effect.radius) : 0;
        const spread = 'spread' in effect ? roundTo(effect.spread) : 0;
        const color = 'color' in effect ?
          `rgba(${Math.round(effect.color.r * 255)}, ${Math.round(effect.color.g * 255)}, ${Math.round(effect.color.b * 255)}, ${effect.color.a})` :
          'rgba(0,0,0,0.1)';
        const inset = effect.type === 'INNER_SHADOW' ? 'inset ' : '';
        return `${inset}${x}px ${y}px ${blur}px ${spread}px ${color}`;
      });

    if (shadows.length > 0) {
      styles.push(`box-shadow: ${shadows.join(', ')}`);
    }
  }

  return styles;
}
