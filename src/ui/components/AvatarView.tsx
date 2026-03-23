import React from 'react';
import {requireNativeComponent, ViewStyle} from 'react-native';

interface AvatarViewProps {
  name: string;
  style?: ViewStyle;
}

// This binds to the native AvatarViewManager registered via ReactPackage
const NativeAvatarView = requireNativeComponent<AvatarViewProps>('AvatarView');

export function AvatarView({
  name,
  style,
}: AvatarViewProps): React.JSX.Element {
  return <NativeAvatarView name={name} style={style} />;
}
