// Type definitions for the plugin

export interface DesignNode {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fills?: Paint[];
  strokes?: Paint[];
  strokeWeight?: number;
  cornerRadius?: number;
  opacity?: number;
  rotation?: number;
  constraints?: Constraints;
  layoutMode?: string;
  layoutAlign?: string;
  primaryAxisAlignItems?: string;
  counterAxisAlignItems?: string;
  paddingLeft?: number;
  paddingRight?: number;
  paddingTop?: number;
  paddingBottom?: number;
  itemSpacing?: number;
  effects?: Effect[];
  children?: DesignNode[];
  characters?: string;
  fontSize?: number;
  fontName?: FontName;
  fontWeight?: number;
  textAlignHorizontal?: string;
  textAlignVertical?: string;
  letterSpacing?: LetterSpacing;
  lineHeight?: LineHeight;
}

export interface Paint {
  type: string;
  color?: RGB;
  opacity?: number;
  gradientStops?: ColorStop[];
  gradientHandlePositions?: Vector[];
  imageHash?: string;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface ColorStop {
  position: number;
  color: RGBA;
}

export interface RGBA extends RGB {
  a: number;
}

export interface Vector {
  x: number;
  y: number;
}

export interface Effect {
  type: string;
  radius?: number;
  color?: RGBA;
  offset?: Vector;
  spread?: number;
  visible?: boolean;
  blendMode?: string;
}

export interface Constraints {
  horizontal: string;
  vertical: string;
}

export interface FontName {
  family: string;
  style: string;
}

export interface LetterSpacing {
  value: number;
  unit: string;
}

export interface LineHeight {
  value: number;
  unit: string;
}
