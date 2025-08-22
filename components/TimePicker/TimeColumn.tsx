import React, { useRef, useEffect, useCallback } from 'react';
import { triggerHapticFeedback } from '../../utils';

interface TimeColumnProps {
  id: string;
  values: (string | number)[];
  selectedValue: string | number;
  onValueChange: (value: string | number) => void;
  label: string;
  itemHeight?: number; // in px, e.g., 44
  columnHeight?: number; // in px, e.g., 220
  scrollBehavior?: ScrollBehavior;
}

const TimeColumn: React.FC<TimeColumnProps> = ({
  id,
  values,
  selectedValue,
  onValueChange,
  label,
  itemHeight = 44, 
  columnHeight = 220,
  scrollBehavior = 'auto',
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isWheelingRef = useRef(false); // To prevent scroll events during wheel-driven changes
  
  const paddingInItems = Math.max(0, Math.floor(((columnHeight - itemHeight) / 2) / itemHeight));

  const snapToValue = useCallback((val: string | number, behavior: ScrollBehavior = 'smooth') => {
    const element = scrollRef.current;
    if (!element) return;

    const selectedIndexInValues = values.findIndex(v => String(v) === String(val));
    if (selectedIndexInValues !== -1) {
      const targetItemIndexInRefs = selectedIndexInValues + paddingInItems;
      const targetItem = itemRefs.current[targetItemIndexInRefs];
      if (targetItem) {
        const offset = targetItem.offsetTop - element.offsetTop - (element.clientHeight / 2) + (targetItem.clientHeight / 2);
        element.scrollTo({ top: offset, behavior });
      }
    }
  }, [values, paddingInItems]); 

  useEffect(() => {
    itemRefs.current = Array(values.length + paddingInItems * 2).fill(null);
  }, [values, paddingInItems]);
  
  useEffect(() => {
    snapToValue(selectedValue, scrollBehavior); 
  }, [selectedValue, scrollBehavior, snapToValue]);

  const handleScroll = useCallback(() => {
    if (isWheelingRef.current) return; 

    const element = scrollRef.current;
    if (!element) return;

    const highlightCenterY = element.scrollTop + element.clientHeight / 2;
    let closestItemIndexInValues = -1;
    let minDistance = Infinity;

    itemRefs.current.forEach((item, indexInRefs) => {
      if (item) {
        const itemValueIndex = indexInRefs - paddingInItems;
        if (itemValueIndex >= 0 && itemValueIndex < values.length) { 
          const itemCenterY = item.offsetTop - element.offsetTop + item.clientHeight / 2;
          const distance = Math.abs(itemCenterY - highlightCenterY);
          if (distance < minDistance) {
            minDistance = distance;
            closestItemIndexInValues = itemValueIndex;
          }
        }
      }
    });
    
    if (closestItemIndexInValues !== -1 && String(values[closestItemIndexInValues]) !== String(selectedValue)) {
      onValueChange(values[closestItemIndexInValues]);
    }
  }, [onValueChange, selectedValue, values, paddingInItems]);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    let scrollTimeout: number;
    const debouncedScrollHandler = () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = window.setTimeout(() => {
        if (!isWheelingRef.current) {
          handleScroll();
        }
      }, 150); 
    };

    element.addEventListener('scroll', debouncedScrollHandler, { passive: true });
    return () => {
      clearTimeout(scrollTimeout);
      element.removeEventListener('scroll', debouncedScrollHandler);
    };
  }, [handleScroll]);

  useEffect(() => {
    const column = scrollRef.current;
    if (!column) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      isWheelingRef.current = true; 

      const currentIndex = values.findIndex(v => String(v) === String(selectedValue));
      if (currentIndex === -1) {
        isWheelingRef.current = false;
        return; 
      }

      let newIndex = currentIndex;
      if (e.deltaY > 0) { 
        newIndex = Math.min(values.length - 1, currentIndex + 1);
      } else if (e.deltaY < 0) { 
        newIndex = Math.max(0, currentIndex - 1);
      }

      if (newIndex !== currentIndex) {
        onValueChange(values[newIndex]);
        triggerHapticFeedback(1);
      }
      
      setTimeout(() => {
        isWheelingRef.current = false;
      }, 50); 
    };

    column.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      column.removeEventListener('wheel', handleWheel);
    };
  }, [values, selectedValue, onValueChange, snapToValue]);


  const renderTimeValue = (indexInRefs: number, isSpacer: boolean) => {
    const actualValue = isSpacer ? null : values[indexInRefs - paddingInItems];
    const isSelected = !isSpacer && actualValue !== null && String(actualValue) === String(selectedValue);
    
    const handleClick = () => {
      if (!isSpacer && actualValue !== null) {
        onValueChange(actualValue);
        triggerHapticFeedback(5);
      }
    };
    
    return (
      <div
        key={isSpacer ? `spacer-${id}-${indexInRefs}` : `${id}-${actualValue}-${indexInRefs}`}
        ref={(el: HTMLDivElement | null) => { itemRefs.current[indexInRefs] = el; }}
        className={`flex items-center justify-center w-full shrink-0
                    text-center cursor-pointer select-none
                    transition-all duration-200 ease-out
                    h-[${itemHeight}px] min-h-[${itemHeight}px]
                    ${isSpacer ? 'opacity-0 pointer-events-none' : 'opacity-70'}
                    ${isSelected 
                        ? 'text-[var(--wc-picker-text-selected)] text-[1.5rem] md:text-[2rem] font-bold opacity-100' 
                        : 'text-[var(--wc-picker-text-default)] text-[1.125rem] md:text-[1.3rem]'
                    }
                    scroll-snap-align-center`}
        onClick={handleClick}
        role={isSpacer ? undefined : "option"}
        aria-selected={!isSpacer && isSelected}
      >
        {isSpacer ? '00' : (typeof actualValue === 'number' && id.includes('minute')) ? String(actualValue).padStart(2, '0') : String(actualValue)}
      </div>
    );
  };
  
  return (
    <div
      id={id}
      ref={scrollRef}
      className={`h-full w-[60px] md:w-[85px] overflow-y-scroll 
                  snap-y snap-mandatory no-scrollbar relative z-0`}
      aria-label={label}
      role="listbox"
      tabIndex={0} 
    >
      {/* Top Spacers */}
      {Array(paddingInItems).fill(null).map((_, i) => renderTimeValue(i, true))}
      {/* Actual Values */}
      {values.map((_, i) => renderTimeValue(i + paddingInItems, false))}
      {/* Bottom Spacers */}
      {Array(paddingInItems).fill(null).map((_, i) => renderTimeValue(i + values.length + paddingInItems, true))}
    </div>
  );
};

export default TimeColumn;
