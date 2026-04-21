import React from 'react';
import Skeleton, { SkeletonProps, SkeletonTheme } from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

// Custom skeleton wrapper that follows your design system
interface CustomSkeletonProps extends SkeletonProps {
  variant?: 'text' | 'card' | 'avatar' | 'button' | 'input';
  lines?: number;
}

const CustomSkeleton: React.FC<CustomSkeletonProps> = ({ 
  variant = 'text',
  lines = 1,
  ...props 
}) => {
  const getVariantProps = () => {
    switch (variant) {
      case 'card':
        return {
          height: 200,
          borderRadius: 16,
          ...props
        };
      case 'avatar':
        return {
          height: 40,
          width: 40,
          circle: true,
          ...props
        };
      case 'button':
        return {
          height: 36,
          borderRadius: 12,
          ...props
        };
      case 'input':
        return {
          height: 42,
          borderRadius: 8,
          ...props
        };
      default:
        return {
          count: lines,
          ...props
        };
    }
  };

  return (
    <SkeletonTheme 
      baseColor="#111111" 
      highlightColor="#1a1a1a"
      borderRadius="8px"
      duration={1.5}
    >
      <Skeleton {...getVariantProps()} />
    </SkeletonTheme>
  );
};

export default CustomSkeleton;