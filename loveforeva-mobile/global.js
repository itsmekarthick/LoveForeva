// Polyfill React globally for libraries that use classic JSX transform
import React from 'react';
if (typeof globalThis.React === 'undefined') {
  globalThis.React = React;
}
