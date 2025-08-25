// __mocks__/react-native-vector-icons.js
import React from 'react';
import { Text } from 'react-native';

// Mock all vector icons
const MockIcon = ({ name, size, color, testID }) => (
  <Text testID={testID}>{name}</Text>
);

export default MockIcon;