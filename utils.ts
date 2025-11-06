// Utility functions for color and style conversion

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => {
    const hex = Math.round(n * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbaToString(r: number, g: number, b: number, a: number): string {
  if (a === 1) {
    return rgbToHex(r, g, b);
  }
  return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${a})`;
}

export function getPaintColor(paint: any): string {
  if (paint.type === 'SOLID' && paint.color) {
    const opacity = paint.opacity !== undefined ? paint.opacity : 1;
    return rgbaToString(paint.color.r, paint.color.g, paint.color.b, opacity);
  }
  return 'transparent';
}

export function getFills(node: any): string {
  if (!node.fills || node.fills.length === 0) {
    return 'transparent';
  }

  const visibleFills = node.fills.filter((fill: any) => fill.visible !== false);
  if (visibleFills.length === 0) {
    return 'transparent';
  }

  return getPaintColor(visibleFills[0]);
}

export function getStrokes(node: any): string {
  if (!node.strokes || node.strokes.length === 0) {
    return 'transparent';
  }

  const visibleStrokes = node.strokes.filter((stroke: any) => stroke.visible !== false);
  if (visibleStrokes.length === 0) {
    return 'transparent';
  }

  return getPaintColor(visibleStrokes[0]);
}

export function getEffects(node: any): any[] {
  if (!node.effects || node.effects.length === 0) {
    return [];
  }

  return node.effects.filter((effect: any) => effect.visible !== false);
}

export function roundTo(num: number, decimals: number = 2): number {
  return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

export function camelCase(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/^[A-Z]/, (chr) => chr.toLowerCase());
}

export function pascalCase(str: string): string {
  const camel = camelCase(str);
  return camel.charAt(0).toUpperCase() + camel.slice(1);
}
