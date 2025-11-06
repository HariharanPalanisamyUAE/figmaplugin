// JSON Converter - Extracts pixel-perfect design data
import { DesignNode } from './types';
import { getFills, getStrokes, getEffects, roundTo } from './utils';

export function convertToJSON(node: SceneNode): string {
  const designData = extractNodeData(node);
  return JSON.stringify(designData, null, 2);
}

function extractNodeData(node: SceneNode): DesignNode {
  const baseData: DesignNode = {
    id: node.id,
    name: node.name,
    type: node.type,
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  };

  // Get position and dimensions
  if ('x' in node && 'y' in node) {
    baseData.x = roundTo(node.x);
    baseData.y = roundTo(node.y);
  }

  if ('width' in node && 'height' in node) {
    baseData.width = roundTo(node.width);
    baseData.height = roundTo(node.height);
  }

  // Get fills
  if ('fills' in node && node.fills !== figma.mixed) {
    baseData.fills = extractPaints(node.fills as ReadonlyArray<Paint>);
  }

  // Get strokes
  if ('strokes' in node && node.strokes !== figma.mixed) {
    baseData.strokes = extractPaints(node.strokes as ReadonlyArray<Paint>);
  }

  // Get stroke weight
  if ('strokeWeight' in node && typeof node.strokeWeight === 'number') {
    baseData.strokeWeight = roundTo(node.strokeWeight);
  }

  // Get corner radius
  if ('cornerRadius' in node && typeof node.cornerRadius === 'number') {
    baseData.cornerRadius = roundTo(node.cornerRadius);
  }

  // Get opacity
  if ('opacity' in node) {
    baseData.opacity = roundTo(node.opacity, 2);
  }

  // Get rotation
  if ('rotation' in node) {
    baseData.rotation = roundTo(node.rotation);
  }

  // Get effects (shadows, blurs)
  if ('effects' in node) {
    const effects = getEffects(node);
    if (effects.length > 0) {
      baseData.effects = effects.map(extractEffect);
    }
  }

  // Get layout properties (Auto Layout)
  if ('layoutMode' in node && node.layoutMode !== 'NONE') {
    baseData.layoutMode = node.layoutMode;

    if ('primaryAxisAlignItems' in node) {
      baseData.primaryAxisAlignItems = node.primaryAxisAlignItems;
    }

    if ('counterAxisAlignItems' in node) {
      baseData.counterAxisAlignItems = node.counterAxisAlignItems;
    }

    if ('paddingLeft' in node) baseData.paddingLeft = roundTo(node.paddingLeft);
    if ('paddingRight' in node) baseData.paddingRight = roundTo(node.paddingRight);
    if ('paddingTop' in node) baseData.paddingTop = roundTo(node.paddingTop);
    if ('paddingBottom' in node) baseData.paddingBottom = roundTo(node.paddingBottom);
    if ('itemSpacing' in node) baseData.itemSpacing = roundTo(node.itemSpacing);
  }

  // Get text properties
  if (node.type === 'TEXT') {
    const textNode = node as TextNode;
    baseData.characters = textNode.characters;

    if (textNode.fontSize !== figma.mixed) {
      baseData.fontSize = roundTo(textNode.fontSize as number);
    }

    if (textNode.fontName !== figma.mixed) {
      baseData.fontName = textNode.fontName as FontName;
    }

    if (textNode.fontWeight !== figma.mixed) {
      baseData.fontWeight = textNode.fontWeight as number;
    }

    baseData.textAlignHorizontal = textNode.textAlignHorizontal;
    baseData.textAlignVertical = textNode.textAlignVertical;

    if (textNode.letterSpacing !== figma.mixed) {
      baseData.letterSpacing = textNode.letterSpacing as LetterSpacing;
    }

    if (textNode.lineHeight !== figma.mixed) {
      baseData.lineHeight = textNode.lineHeight as LineHeight;
    }
  }

  // Get children
  if ('children' in node) {
    baseData.children = node.children.map(child => extractNodeData(child));
  }

  return baseData;
}

function extractPaints(paints: ReadonlyArray<Paint>): any[] {
  return paints.map(paint => {
    const paintData: any = {
      type: paint.type,
    };

    if (paint.visible !== undefined) {
      paintData.visible = paint.visible;
    }

    if (paint.opacity !== undefined) {
      paintData.opacity = roundTo(paint.opacity, 2);
    }

    if (paint.type === 'SOLID' && 'color' in paint) {
      paintData.color = {
        r: roundTo(paint.color.r, 3),
        g: roundTo(paint.color.g, 3),
        b: roundTo(paint.color.b, 3),
      };
    }

    if (paint.type === 'GRADIENT_LINEAR' || paint.type === 'GRADIENT_RADIAL' || paint.type === 'GRADIENT_ANGULAR') {
      if ('gradientStops' in paint) {
        paintData.gradientStops = paint.gradientStops.map(stop => ({
          position: roundTo(stop.position, 3),
          color: {
            r: roundTo(stop.color.r, 3),
            g: roundTo(stop.color.g, 3),
            b: roundTo(stop.color.b, 3),
            a: roundTo(stop.color.a, 3),
          },
        }));
      }
    }

    return paintData;
  });
}

function extractEffect(effect: Effect): any {
  const effectData: any = {
    type: effect.type,
    visible: effect.visible,
  };

  if ('radius' in effect) {
    effectData.radius = roundTo(effect.radius);
  }

  if ('color' in effect) {
    effectData.color = {
      r: roundTo(effect.color.r, 3),
      g: roundTo(effect.color.g, 3),
      b: roundTo(effect.color.b, 3),
      a: roundTo(effect.color.a, 3),
    };
  }

  if ('offset' in effect) {
    effectData.offset = {
      x: roundTo(effect.offset.x),
      y: roundTo(effect.offset.y),
    };
  }

  if ('spread' in effect) {
    effectData.spread = roundTo(effect.spread);
  }

  return effectData;
}
