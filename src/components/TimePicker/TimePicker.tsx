import React, { useState, useEffect, useRef } from 'react';
import TimeColumn from '@/components/TimePicker/TimeColumn';
import { SelectedTime } from '@/types';
import { DEFAULT_INITIAL_TIME } from '@/constants';

interface TimePickerProps {
  selectedTime: SelectedTime;
  onTimeChange: (newTime: SelectedTime) => void;
  itemHeight?: number; // in px
  pickerHeight?: number; // in px
}

const hoursArray = Array.from({ length: 12 }, (_, i) => i + 1); // 1-12
const minutesArray = Array.from({ length: 60 }, (_, i) => i); // 0-59
const ampmArray = ['AM', 'PM'];

const TimePicker: React.FC<TimePickerProps> = ({ selectedTime, onTimeChange, itemHeight = 44, pickerHeight = 220 }) => {
  const [animatedDisplayTime, setAnimatedDisplayTime] = useState<SelectedTime>(selectedTime);
  const [currentScrollBehavior, setCurrentScrollBehavior] = useState<ScrollBehavior>('auto');
  const initialAnimationAttemptedRef = useRef(false);

  useEffect(() => {
    if (initialAnimationAttemptedRef.current) return;
    initialAnimationAttemptedRef.current = true;

    if (
      selectedTime.hour === DEFAULT_INITIAL_TIME.hour &&
      selectedTime.minute === DEFAULT_INITIAL_TIME.minute &&
      selectedTime.ampm === DEFAULT_INITIAL_TIME.ampm
    ) {
      // Start animation: Snap to 1:00 AM
      setAnimatedDisplayTime({ hour: 1, minute: 0, ampm: 'AM' });
      // currentScrollBehavior is already 'auto' by default

      const startAnimationTimer = setTimeout(() => {
        // After a short delay, start smooth scroll to target
        setCurrentScrollBehavior('smooth');
        setAnimatedDisplayTime(DEFAULT_INITIAL_TIME); // Animate to 6:30 AM

        const endAnimationTimer = setTimeout(() => {
          // After animation duration, set behavior back to auto
          setCurrentScrollBehavior('auto');
        }, 250); // Assumed duration of smooth scroll
        return () => clearTimeout(endAnimationTimer);
      }, 50); // Delay before starting smooth scroll
      return () => clearTimeout(startAnimationTimer);
    } else {
      // If selectedTime is not the default, ensure display matches and behavior is auto.
      // This also covers the case where animatedDisplayTime might have been initialized
      // differently if selectedTime was not the default from the start.
      setAnimatedDisplayTime(selectedTime);
      setCurrentScrollBehavior('auto');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Mount-only effect for initial animation logic

  // Effect to keep animatedDisplayTime in sync with selectedTime prop *after* initial animation attempt.
  useEffect(() => {
    // initialAnimationAttemptedRef.current will be true after the mount effect has run.
    // This ensures we only sync if the prop changes *after* the initial setup.
    if (initialAnimationAttemptedRef.current) {
      if (
        selectedTime.hour !== animatedDisplayTime.hour ||
        selectedTime.minute !== animatedDisplayTime.minute ||
        selectedTime.ampm !== animatedDisplayTime.ampm
      ) {
        setAnimatedDisplayTime(selectedTime);
        setCurrentScrollBehavior('auto'); // External prop changes should snap
      }
    }
  }, [selectedTime, animatedDisplayTime]);


  const handleTimePartChange = (part: Partial<SelectedTime>) => {
    const newTime = { ...animatedDisplayTime, ...part };
    // If user interacts while a smooth scroll is happening (likely the initial animation),
    // switch to 'auto' to make their interaction responsive and cancel further smooth scroll.
    if (currentScrollBehavior === 'smooth') {
      setCurrentScrollBehavior('auto');
    }
    setAnimatedDisplayTime(newTime); // Update internal display immediately
    onTimeChange(newTime); // Notify parent
  };

  const handleHourChange = (hour: string | number) => handleTimePartChange({ hour: Number(hour) });
  const handleMinuteChange = (minute: string | number) => handleTimePartChange({ minute: Number(minute) });
  const handleAmPmChange = (ampm: string | number) => handleTimePartChange({ ampm: ampm as 'AM' | 'PM' });
  
  const pickerStyle = { height: `${pickerHeight}px` };
  const highlightZoneStyle = { height: `${itemHeight}px` };

  return (
    <div 
      className="relative flex justify-center items-center gap-px p-2 rounded-xl
                 bg-[var(--wc-picker-bg)] border border-[var(--wc-card-border)] 
                 shadow-[inset_0_2px_4px_0_rgba(0,0,0,0.2)] overflow-hidden
                 w-[280px] md:w-[380px]"
      style={pickerStyle}
    >
      {/* Background Masking Layers */}
      <div className="absolute inset-0 pointer-events-none z-[2] 
                      bg-[linear-gradient(to_bottom,var(--wc-picker-bg)_0%,transparent_30%,transparent_70%,var(--wc-picker-bg)_100%)]">
      </div>
      
      {/* Highlight Zone */}
      <div 
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 z-[1] pointer-events-none
                   bg-[var(--wc-picker-highlight-bg)] 
                   border-t border-b border-[var(--wc-picker-highlight-border)]"
        style={highlightZoneStyle}
      ></div>

      {/* Time Columns */}
      <TimeColumn
        id="hours-column"
        values={hoursArray}
        selectedValue={animatedDisplayTime.hour}
        onValueChange={handleHourChange}
        label="Hours"
        itemHeight={itemHeight}
        columnHeight={pickerHeight}
        scrollBehavior={currentScrollBehavior}
      />
      <span className="text-[1.5rem] md:text-[2.2rem] font-bold text-[var(--wc-text-strong)] self-center z-[1] mx-0.5">:</span>
      <TimeColumn
        id="minutes-column"
        values={minutesArray}
        selectedValue={animatedDisplayTime.minute}
        onValueChange={handleMinuteChange}
        label="Minutes"
        itemHeight={itemHeight}
        columnHeight={pickerHeight}
        scrollBehavior={currentScrollBehavior}
      />
      <TimeColumn
        id="ampm-column"
        values={ampmArray}
        selectedValue={animatedDisplayTime.ampm}
        onValueChange={handleAmPmChange}
        label="AM/PM"
        itemHeight={itemHeight}
        columnHeight={pickerHeight}
        scrollBehavior={currentScrollBehavior}
      />
    </div>
  );
};

export default TimePicker;
