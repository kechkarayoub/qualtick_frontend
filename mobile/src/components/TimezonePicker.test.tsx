import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { FlatList, TextInput, TouchableOpacity } from 'react-native';

import TimezonePicker from './TimezonePicker';

const mockOnClose = jest.fn();
const mockOnSelect = jest.fn();

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('../contexts/ThemeContext', () => ({
  useTheme: () => ({
    colors: {
      background: '#fff',
      text: '#111',
      textSecondary: '#666',
      primary: '#00f',
      border: '#ccc',
    },
  }),
}));

describe('TimezonePicker', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockOnSelect.mockResolvedValue(undefined);
  });

  const renderPicker = () => {
    let tree!: ReactTestRenderer.ReactTestRenderer;
    ReactTestRenderer.act(() => {
      tree = ReactTestRenderer.create(
        <TimezonePicker
          visible
          currentTimezone="UTC"
          onClose={mockOnClose}
          onSelect={mockOnSelect}
        />,
      );
    });
    return tree;
  };

  it('filters timezone choices and persists the selected value before closing', async () => {
    const tree = renderPicker();
    const search = tree.root.findByType(TextInput);
    ReactTestRenderer.act(() => search.props.onChangeText('Europe/Paris'));

    const list = tree.root.findByType(FlatList);
    expect(list.props.data).toEqual(['UTC', 'Europe/Paris']);
    const option = list.props.renderItem({ item: 'Europe/Paris', index: 0, separators: {} });
    let optionTree!: ReactTestRenderer.ReactTestRenderer;
    ReactTestRenderer.act(() => {
      optionTree = ReactTestRenderer.create(option);
    });

    await ReactTestRenderer.act(async () => {
      await optionTree.root.findByType(TouchableOpacity).props.onPress();
      await Promise.resolve();
    });

    expect(mockOnSelect).toHaveBeenCalledWith('Europe/Paris');
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('keeps the picker open when saving fails', async () => {
    mockOnSelect.mockRejectedValueOnce(new Error('invalid timezone'));
    const tree = renderPicker();
    const list = tree.root.findByType(FlatList);
    const option = list.props.renderItem({ item: 'UTC', index: 0, separators: {} });
    let optionTree!: ReactTestRenderer.ReactTestRenderer;
    ReactTestRenderer.act(() => {
      optionTree = ReactTestRenderer.create(option);
    });

    await ReactTestRenderer.act(async () => {
      await optionTree.root.findByType(TouchableOpacity).props.onPress();
      await Promise.resolve();
    });

    expect(mockOnClose).not.toHaveBeenCalled();
  });
});
