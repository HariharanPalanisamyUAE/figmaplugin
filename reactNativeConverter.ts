// React Native Converter
import { getFills, getStrokes, getEffects, roundTo, pascalCase } from './utils';

export function convertToReactNative(node: SceneNode): string {
  const componentName = pascalCase(node.name);
  const { component, styles } = generateComponent(node, componentName);

  let output = `import React from 'react';\n`;
  output += `import { View, Text, StyleSheet } from 'react-native';\n\n`;
  output += `const ${componentName} = () => {\n`;
  output += `  return (\n`;
  output += component.split('\n').map(line => '    ' + line).join('\n');
  output += `\n  );\n`;
  output += `};\n\n`;
  output += `const styles = StyleSheet.create({\n`;
  output += styles.split('\n').map(line => '  ' + line).join('\n');
  output += `\n});\n\n`;
  output += `export default ${componentName};`;

  return output;
}

function generateComponent(node: SceneNode, componentName: string, depth: number = 0): { component: string; styles: string } {
  const styleName = depth === 0 ? 'container' : `${node.type.toLowerCase()}_${node.id.substring(0, 6)}`;
  const styles: string[] = [];
  let component = '';

  // Determine component type
  const isText = node.type === 'TEXT';
  const hasChildren = 'children' in node && node.children.length > 0;

  // Extract styles
  const styleObj = extractStyles(node);
  styles.push(`${styleName}: ${JSON.stringify(styleObj, null, 2).replace(/"([^"]+)":/g, '$1:')}`);

  // Generate component JSX
  if (isText) {
    const textNode = node as TextNode;
    component += `<Text style={styles.${styleName}}>\n`;
    component += `  ${textNode.characters}\n`;
    component += `</Text>`;
  } else {
    component += `<View style={styles.${styleName}}>`;

    // Add children
    if (hasChildren) {
      component += '\n';
      const childComponents: string[] = [];
      const childStyles: string[] = [];

      node.children.forEach((child, index) => {
        const childResult = generateComponent(child, componentName, depth + 1);
        childComponents.push(childResult.component);
        childStyles.push(childResult.styles);
      });

      component += childComponents.map(c => c.split('\n').map(line => '  ' + line).join('\n')).join('\n');
      styles.push(...childStyles);
      component += '\n';
    }

    component += `</View>`;
  }

  return {
    component,
    styles: styles.join(',\n'),
  };
}

function extractStyles(node: SceneNode): any {
  const style: any = {};

  // Dimensions
  if ('width' in node && 'height' in node) {
    style.width = roundTo(node.width);
    style.height = roundTo(node.height);
  }

  // Position (React Native uses flex by default, but we can add position absolute if needed)
  if ('x' in node && 'y' in node && node.parent && node.parent.type !== 'PAGE') {
    // Only add absolute positioning if not at root
    const x = roundTo(node.x);
    const y = roundTo(node.y);
    if (x !== 0 || y !== 0) {
      style.position = 'absolute';
      style.left = x;
      style.top = y;
    }
  }

  // Layout (Auto Layout -> Flexbox)
  if ('layoutMode' in node && node.layoutMode !== 'NONE') {
    style.display = 'flex';

    if (node.layoutMode === 'HORIZONTAL') {
      style.flexDirection = 'row';
    } else if (node.layoutMode === 'VERTICAL') {
      style.flexDirection = 'column';
    }

    // Alignment
    if ('primaryAxisAlignItems' in node) {
      const alignMap: { [key: string]: string } = {
        'MIN': 'flex-start',
        'CENTER': 'center',
        'MAX': 'flex-end',
        'SPACE_BETWEEN': 'space-between',
      };
      style.justifyContent = alignMap[node.primaryAxisAlignItems] || 'flex-start';
    }

    if ('counterAxisAlignItems' in node) {
      const alignMap: { [key: string]: string } = {
        'MIN': 'flex-start',
        'CENTER': 'center',
        'MAX': 'flex-end',
      };
      style.alignItems = alignMap[node.counterAxisAlignItems] || 'flex-start';
    }

    // Gap is not directly supported in React Native, but we can use margin
    if ('itemSpacing' in node && node.itemSpacing > 0) {
      style.gap = roundTo(node.itemSpacing);
    }

    // Padding
    if ('paddingLeft' in node && 'paddingRight' in node && 'paddingTop' in node && 'paddingBottom' in node) {
      const pl = roundTo(node.paddingLeft);
      const pr = roundTo(node.paddingRight);
      const pt = roundTo(node.paddingTop);
      const pb = roundTo(node.paddingBottom);

      if (pl === pr && pt === pb && pl === pt) {
        style.padding = pl;
      } else if (pl === pr && pt === pb) {
        style.paddingHorizontal = pl;
        style.paddingVertical = pt;
      } else {
        style.paddingLeft = pl;
        style.paddingRight = pr;
        style.paddingTop = pt;
        style.paddingBottom = pb;
      }
    }
  }

  // Background color
  if ('fills' in node && node.fills !== figma.mixed) {
    const fills = node.fills as ReadonlyArray<Paint>;
    if (fills.length > 0 && fills[0].type === 'SOLID') {
      const color = getFills(node);
      if (color !== 'transparent') {
        style.backgroundColor = color;
      }
    }
  }

  // Border
  if ('strokes' in node && node.strokes !== figma.mixed) {
    const strokes = node.strokes as ReadonlyArray<Paint>;
    if (strokes.length > 0) {
      const borderColor = getStrokes(node);
      if (borderColor !== 'transparent') {
        style.borderColor = borderColor;

        if ('strokeWeight' in node && typeof node.strokeWeight === 'number') {
          style.borderWidth = roundTo(node.strokeWeight);
        }
      }
    }
  }

  // Border radius
  if ('cornerRadius' in node && typeof node.cornerRadius === 'number') {
    style.borderRadius = roundTo(node.cornerRadius);
  }

  // Opacity
  if ('opacity' in node && node.opacity !== 1) {
    style.opacity = roundTo(node.opacity, 2);
  }

  // Rotation
  if ('rotation' in node && node.rotation !== 0) {
    style.transform = [{ rotate: `${roundTo(node.rotation)}deg` }];
  }

  // Text properties
  if (node.type === 'TEXT') {
    const textNode = node as TextNode;

    // Font size
    if (textNode.fontSize !== figma.mixed) {
      style.fontSize = roundTo(textNode.fontSize as number);
    }

    // Font weight
    if (textNode.fontWeight !== figma.mixed) {
      const weight = textNode.fontWeight as number;
      const weightMap: { [key: number]: string } = {
        100: '100',
        200: '200',
        300: '300',
        400: 'normal',
        500: '500',
        600: '600',
        700: 'bold',
        800: '800',
        900: '900',
      };
      style.fontWeight = weightMap[weight] || 'normal';
    }

    // Font family
    if (textNode.fontName !== figma.mixed) {
      const fontName = textNode.fontName as FontName;
      style.fontFamily = fontName.family;
    }

    // Text alignment
    const alignMap: { [key: string]: string } = {
      'LEFT': 'left',
      'CENTER': 'center',
      'RIGHT': 'right',
      'JUSTIFIED': 'justify',
    };
    if (alignMap[textNode.textAlignHorizontal]) {
      style.textAlign = alignMap[textNode.textAlignHorizontal];
    }

    // Text color
    if (textNode.fills !== figma.mixed) {
      const fills = textNode.fills as ReadonlyArray<Paint>;
      if (fills.length > 0 && fills[0].type === 'SOLID') {
        const color = getFills(textNode);
        if (color !== 'transparent') {
          style.color = color;
        }
      }
    }

    // Letter spacing
    if (textNode.letterSpacing !== figma.mixed) {
      const letterSpacing = textNode.letterSpacing as LetterSpacing;
      if (letterSpacing.unit === 'PIXELS') {
        style.letterSpacing = roundTo(letterSpacing.value);
      } else if (letterSpacing.unit === 'PERCENT') {
        // Convert percentage to pixels based on font size
        const fontSize = textNode.fontSize !== figma.mixed ? textNode.fontSize as number : 16;
        style.letterSpacing = roundTo((letterSpacing.value / 100) * fontSize);
      }
    }

    // Line height
    if (textNode.lineHeight !== figma.mixed) {
      const lineHeight = textNode.lineHeight as LineHeight;
      if (lineHeight.unit === 'PIXELS') {
        style.lineHeight = roundTo(lineHeight.value);
      } else if (lineHeight.unit === 'PERCENT') {
        const fontSize = textNode.fontSize !== figma.mixed ? textNode.fontSize as number : 16;
        style.lineHeight = roundTo((lineHeight.value / 100) * fontSize);
      }
    }
  }

  // Shadow effects
  if ('effects' in node) {
    const effects = getEffects(node);
    effects.forEach(effect => {
      if (effect.type === 'DROP_SHADOW') {
        style.shadowColor = 'color' in effect ?
          `rgba(${Math.round(effect.color.r * 255)}, ${Math.round(effect.color.g * 255)}, ${Math.round(effect.color.b * 255)}, ${effect.color.a})` :
          'rgba(0,0,0,0.1)';
        style.shadowOffset = {
          width: 'offset' in effect ? roundTo(effect.offset.x) : 0,
          height: 'offset' in effect ? roundTo(effect.offset.y) : 0,
        };
        style.shadowOpacity = 'color' in effect ? roundTo(effect.color.a, 2) : 0.1;
        style.shadowRadius = 'radius' in effect ? roundTo(effect.radius) : 0;
        style.elevation = 'radius' in effect ? Math.round(effect.radius / 2) : 2; // Android elevation
      }
    });
  }

  return style;
}
