export type KeyboardModifiers = {
  shift: boolean;
  alpha: boolean;
  alphaLock: boolean;
};

export type KeyFunction = {
  primary: string;
  shift?: string;
  alpha?: string;
};

export const INITIAL_KEYBOARD_MODIFIERS: KeyboardModifiers = {
  shift: false,
  alpha: false,
  alphaLock: false,
};

export function pressModifier(
  key: "SHIFT" | "ALPHA",
  current: KeyboardModifiers,
): KeyboardModifiers {
  if (key === "SHIFT") {
    return { ...current, shift: !current.shift };
  }

  // SHIFT followed by ALPHA enters Alpha Lock. ALPHA again releases it.
  if (current.shift) {
    return { shift: false, alpha: true, alphaLock: true };
  }
  if (current.alphaLock) {
    return INITIAL_KEYBOARD_MODIFIERS;
  }
  return { ...current, alpha: true, shift: false };
}

export function resolveKeyFunction(
  key: KeyFunction,
  current: KeyboardModifiers,
): { value: string; modifiers: KeyboardModifiers } {
  const value = current.alpha && key.alpha !== undefined
    ? key.alpha
    : current.shift && key.shift !== undefined
      ? key.shift
      : key.primary;

  return {
    value,
    modifiers: {
      shift: false,
      alpha: current.alphaLock,
      alphaLock: current.alphaLock,
    },
  };
}

export function clearKeyboardModifiers(): KeyboardModifiers {
  return INITIAL_KEYBOARD_MODIFIERS;
}

export type BasicTrigFunction = "sin" | "cos" | "tan";

export function hyperbolicFunctionFor(
  key: BasicTrigFunction,
  inverse = false,
): string {
  return `${inverse ? "a" : ""}${key}h`;
}
