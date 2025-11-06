# Design to Code Converter - Figma Plugin

A powerful Figma plugin that converts your designs with **perfect pixel accuracy** to:
- 📄 **JSON** - Complete design data export
- 🎨 **Tailwind CSS** - Utility-first CSS framework
- ⚛️ **React Native** - Mobile app components

## Features

- **Pixel-Perfect Export**: Extracts exact dimensions, colors, spacing, and typography
- **Auto Layout Support**: Converts Figma's Auto Layout to Flexbox (Tailwind/React Native)
- **Text Properties**: Preserves fonts, sizes, weights, alignment, and letter spacing
- **Effects**: Exports shadows, blur, and other visual effects
- **Nested Components**: Handles complex component hierarchies
- **Multiple Formats**: Switch between JSON, Tailwind, and React Native with one click

## Installation

### For Development

1. Clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the plugin:
   ```bash
   npm run build
   ```

4. In Figma:
   - Go to `Plugins` → `Development` → `Import plugin from manifest...`
   - Select the `manifest.json` file from this directory

### For Production

1. Build the plugin:
   ```bash
   npm run build
   ```

2. The plugin is ready to publish or use locally

## Usage

1. **Select a Layer**: Choose any frame, component, or element in Figma
2. **Open Plugin**: Run "Design to Code Converter" from the Plugins menu
3. **Choose Format**: Click one of the export buttons:
   - **Export as JSON** - Get complete design data
   - **Export as Tailwind CSS** - Get HTML with Tailwind classes
   - **Export as React Native** - Get ready-to-use React Native components
4. **Copy Code**: Click "Copy to Clipboard" to use in your project

## Output Examples

### JSON Export
```json
{
  "id": "123:456",
  "name": "Button",
  "type": "FRAME",
  "x": 100,
  "y": 200,
  "width": 120,
  "height": 40,
  "fills": [{
    "type": "SOLID",
    "color": { "r": 0.1, "g": 0.5, "b": 1 }
  }],
  "cornerRadius": 8
}
```

### Tailwind CSS Export
```html
<!-- Button -->
<div class="relative flex flex-row justify-center items-center w-[120px] h-[40px] px-4 py-2 bg-[#1a80ff] rounded-lg">
  <Text style={styles.text}>
    Click me
  </Text>
</div>
```

### React Native Export
```jsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const Button = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Click me
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 120,
    height: 40,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#1a80ff',
    borderRadius: 8
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff'
  }
});

export default Button;
```

## Supported Properties

### Layout & Position
- Position (x, y coordinates)
- Dimensions (width, height)
- Auto Layout (flex direction, alignment, spacing, padding)
- Rotation and transforms

### Styling
- Background colors and fills
- Borders (color, width)
- Border radius
- Opacity
- Shadows and effects

### Typography
- Font family, size, and weight
- Text alignment
- Letter spacing
- Line height
- Text color

## Development

### Project Structure
```
figmaplugin/
├── manifest.json          # Plugin manifest
├── ui.html               # Plugin UI
├── code.ts               # Main plugin code
├── types.ts              # TypeScript type definitions
├── utils.ts              # Utility functions
├── jsonConverter.ts      # JSON export logic
├── tailwindConverter.ts  # Tailwind CSS export logic
├── reactNativeConverter.ts # React Native export logic
├── package.json          # Dependencies
└── tsconfig.json         # TypeScript config
```

### Build Commands
- `npm run build` - Build once
- `npm run watch` - Watch mode for development

## Requirements

- Figma Desktop App or Figma in Browser
- Node.js 14+ (for development)
- TypeScript 5+ (for development)

## Tips

1. **Complex Designs**: The plugin works best with well-structured designs using Auto Layout
2. **Custom Styles**: Some complex gradients may export as inline styles
3. **Component Names**: Use descriptive names in Figma for better code output
4. **Text Elements**: Ensure text layers have proper styling for accurate export

## Known Limitations

- Image fills export as references (hash) in JSON format
- Complex gradients may need manual adjustment
- Some Figma-specific effects may not have direct CSS/React Native equivalents

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## License

MIT License - feel free to use this plugin in your projects!

## Support

For issues, questions, or feature requests, please open an issue on GitHub.
