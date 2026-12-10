import { extendTheme, type ThemeConfig } from "@chakra-ui/react";

/**
 * Balanceé design system.
 * Warm paper canvas, deep evergreen brand colour and a lime accent that only
 * appears on the dark balance card and key highlights. Components read the
 * semantic tokens below, so light and dark mode stay in sync.
 */

const config: ThemeConfig = {
  initialColorMode: "system",
  useSystemColorMode: true,
};

const colors = {
  brand: {
    50: "#EAF7F1",
    100: "#CDEBDD",
    200: "#9FD7BF",
    300: "#6CBF9D",
    400: "#3FA77F",
    500: "#1F8A66",
    600: "#176F52",
    700: "#125741",
    800: "#0D4031",
    900: "#082A20",
  },
  lime: {
    300: "#DDF79A",
    400: "#C8F169",
    500: "#B2DD4A",
  },
};

const semanticTokens = {
  colors: {
    canvas: { default: "#F5F4EF", _dark: "#0B0F0D" },
    surface: { default: "#FFFFFF", _dark: "#121815" },
    "surface.subtle": { default: "#EFEEE8", _dark: "#18201C" },
    "surface.hover": { default: "#F3F2EC", _dark: "#1C2520" },
    line: { default: "#E4E2DA", _dark: "#232C27" },
    ink: { default: "#14140F", _dark: "#EEF0EC" },
    muted: { default: "#62635B", _dark: "#9AA39D" },
    accent: { default: "brand.600", _dark: "brand.300" },
    "accent.subtle": { default: "brand.50", _dark: "rgba(63,167,127,0.14)" },
    "hero.bg": { default: "#0F2A21", _dark: "#0F2A21" },
    "hero.muted": { default: "rgba(255,255,255,0.64)", _dark: "rgba(255,255,255,0.64)" },
    positive: { default: "brand.600", _dark: "brand.300" },
    danger: { default: "#C2412D", _dark: "#F08A76" },
  },
  shadows: {
    card: {
      default: "0 1px 2px rgba(20,20,15,0.04), 0 4px 16px rgba(20,20,15,0.04)",
      _dark: "0 1px 2px rgba(0,0,0,0.4)",
    },
  },
};

const fonts = {
  heading: "var(--font-geist-sans), system-ui, sans-serif",
  body: "var(--font-geist-sans), system-ui, sans-serif",
  mono: "var(--font-geist-mono), ui-monospace, monospace",
};

const styles = {
  global: {
    body: {
      bg: "canvas",
      color: "ink",
      fontFeatureSettings: '"tnum" 1',
    },
    "*::selection": { bg: "lime.300", color: "#0F2A21" },
  },
};

const focusRing = {
  _focusVisible: { boxShadow: "0 0 0 3px var(--chakra-colors-brand-300)", outline: "none" },
};

const components = {
  Button: {
    baseStyle: { fontWeight: 600, borderRadius: "lg", ...focusRing },
    variants: {
      solid: (p: { colorScheme: string }) =>
        p.colorScheme === "brand"
          ? {
              bg: "brand.600",
              color: "white",
              _hover: { bg: "brand.700", _disabled: { bg: "brand.600" } },
              _active: { bg: "brand.800" },
              _dark: { bg: "brand.300", color: "#0B0F0D", _hover: { bg: "brand.200" } },
            }
          : {},
      lime: {
        bg: "lime.400",
        color: "#0F2A21",
        _hover: { bg: "lime.300" },
        _active: { bg: "lime.500" },
      },
      soft: {
        bg: "surface.subtle",
        color: "ink",
        _hover: { bg: "surface.hover" },
      },
    },
    defaultProps: { colorScheme: "brand" },
  },
  Input: {
    variants: {
      outline: {
        field: {
          bg: "surface",
          borderColor: "line",
          borderRadius: "lg",
          _hover: { borderColor: "muted" },
          _focusVisible: { borderColor: "accent", boxShadow: "0 0 0 1px var(--chakra-colors-accent)" },
        },
      },
    },
  },
  Select: {
    variants: {
      outline: {
        field: {
          bg: "surface",
          borderColor: "line",
          borderRadius: "lg",
          _hover: { borderColor: "muted" },
          _focusVisible: { borderColor: "accent", boxShadow: "0 0 0 1px var(--chakra-colors-accent)" },
        },
      },
    },
  },
  FormLabel: { baseStyle: { fontSize: "sm", fontWeight: 600, color: "ink", mb: 1.5 } },
  Modal: {
    baseStyle: {
      dialog: { bg: "surface", borderRadius: "2xl", borderWidth: "1px", borderColor: "line" },
      overlay: { bg: "blackAlpha.500", backdropFilter: "blur(2px)" },
    },
  },
  Menu: {
    baseStyle: {
      list: { bg: "surface", borderColor: "line", borderRadius: "xl", boxShadow: "lg", p: 1.5 },
      item: { bg: "transparent", borderRadius: "md", _hover: { bg: "surface.hover" }, _focus: { bg: "surface.hover" } },
    },
  },
  Popover: {
    baseStyle: { content: { bg: "surface", borderColor: "line", borderRadius: "xl", boxShadow: "lg" } },
  },
  Table: {
    variants: {
      simple: {
        th: {
          color: "muted",
          borderColor: "line",
          fontSize: "xs",
          letterSpacing: "0.04em",
          fontWeight: 600,
          textTransform: "none",
        },
        td: { borderColor: "line" },
      },
    },
  },
};

const customTheme = extendTheme({ config, colors, semanticTokens, fonts, styles, components });

export default customTheme;
