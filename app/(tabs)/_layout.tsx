// (tabs)/_layout.tsx
import TabBar from '@/components/TabBar';
import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <>
      <Tabs tabBar={props => <TabBar {...props} />}>
        <Tabs.Screen name="learn" options={{headerShown: false}} />
        <Tabs.Screen name="notes" options={{headerShown: false}} />
        <Tabs.Screen name="index" options={{headerShown: false}} />
        <Tabs.Screen name="todo" options={{headerShown: false}} />
        <Tabs.Screen name="activity" options={{headerShown: false}} />
      </Tabs>
    </>
  )
}