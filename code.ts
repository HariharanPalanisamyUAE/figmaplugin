// Main plugin code
import { convertToJSON } from './jsonConverter';
import { convertToTailwind } from './tailwindConverter';
import { convertToReactNative } from './reactNativeConverter';

// Show the plugin UI
figma.showUI(__html__, {
  width: 360,
  height: 500,
});

// Handle messages from the UI
figma.ui.onmessage = async (msg) => {
  try {
    // Check if user has selected something
    const selection = figma.currentPage.selection;

    if (selection.length === 0) {
      figma.ui.postMessage({
        type: 'error',
        message: 'Please select a layer or frame to export',
      });
      return;
    }

    if (selection.length > 1) {
      figma.ui.postMessage({
        type: 'error',
        message: 'Please select only one layer or frame at a time',
      });
      return;
    }

    const node = selection[0];

    // Handle different export types
    if (msg.type === 'export-json') {
      const code = convertToJSON(node);
      figma.ui.postMessage({
        type: 'export-result',
        code: code,
        format: 'json',
      });
      figma.notify('✅ JSON exported successfully!');
    } else if (msg.type === 'export-tailwind') {
      const code = convertToTailwind(node);
      figma.ui.postMessage({
        type: 'export-result',
        code: code,
        format: 'tailwind',
      });
      figma.notify('✅ Tailwind CSS exported successfully!');
    } else if (msg.type === 'export-react-native') {
      const code = convertToReactNative(node);
      figma.ui.postMessage({
        type: 'export-result',
        code: code,
        format: 'react-native',
      });
      figma.notify('✅ React Native exported successfully!');
    }
  } catch (error) {
    console.error('Error in plugin:', error);
    figma.ui.postMessage({
      type: 'error',
      message: `Error: ${error.message}`,
    });
    figma.notify('❌ Export failed. Check console for details.');
  }
};
