//Icons for bottom navigation. 
import { Ionicons } from '@expo/vector-icons';
import React, { JSX } from 'react';

type IconProps = {
  color: string;
};

export const icons: Record<string, (props: IconProps) => JSX.Element> = {
  learn: ({ color }) => <Ionicons name="book-sharp" size={25} color={color} />,
  notes: ({ color }) => <Ionicons name="reader" size={25} color={color} />,
  index: ({ color }) => <Ionicons name="person" size={25} color={color} />,
  todo: ({ color }) => <Ionicons name="checkmark-outline" size={25} color={color} />,
  activity: ({ color }) => <Ionicons name="barbell-sharp" size={25} color={color} />,
};