const React = require('react');

const Camera = (props) => React.createElement('View', props);

function useCameraDevice() {
  return { id: 'back' };
}

function useCameraPermission() {
  return {
    hasPermission: true,
    canRequestPermission: true,
    requestPermission: async () => true,
  };
}

function usePhotoOutput() {
  return {
    capturePhotoToFile: async () => ({ filePath: '/tmp/photo.jpg' }),
  };
}

module.exports = {
  Camera,
  useCameraDevice,
  useCameraPermission,
  usePhotoOutput,
};
module.exports.default = module.exports;
