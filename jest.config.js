/* module.exports = {
    preset: "react-native",
    setupFilesAfterEnv: [
      "@testing-library/jest-native/extend-expect"
    ],
    transform: {
      "^.+\\.(js|jsx|ts|tsx)$": "babel-jest"
    },
    transformIgnorePatterns: [
      "node_modules/(?!(react-native|@react-native|@testing-library|react-native-vector-icons)/)"
    ],
    moduleNameMapping: {
      "\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$": "<rootDir>/__mocks__/fileMock.js",
      "\\.(css|less)$": "<rootDir>/__mocks__/styleMock.js"
    },
    moduleFileExtensions: [
      "ts",
      "tsx",
      "js",
      "jsx",
      "json",
      "node"
    ]
  }    
 */

  module.exports = { 
    jest: {
      "preset": "react-native",
    
    }
  }
