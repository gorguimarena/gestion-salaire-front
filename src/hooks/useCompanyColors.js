import { useEffect } from 'react';

// Function to convert hex to HSL
const hexToHsl = (hex) => {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0; // achromatic
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
};

export const useCompanyColors = (company) => {
  useEffect(() => {
    if (company) {
      // Convert hex colors to HSL and apply to CSS variables
      const primaryHsl = hexToHsl(company.primaryColor);
      const secondaryHsl = hexToHsl(company.secondaryColor);

      document.documentElement.style.setProperty('--primary', primaryHsl);
      document.documentElement.style.setProperty('--secondary', secondaryHsl);

      // Also set hover variants (slightly lighter)
      const primaryHover = `${primaryHsl.split(' ')[0]} ${primaryHsl.split(' ')[1]} ${Math.min(100, parseInt(primaryHsl.split(' ')[2]) + 5)}%`;
      const secondaryHover = `${secondaryHsl.split(' ')[0]} ${secondaryHsl.split(' ')[1]} ${Math.min(100, parseInt(secondaryHsl.split(' ')[2]) + 5)}%`;

      document.documentElement.style.setProperty('--primary-hover', primaryHover);
      document.documentElement.style.setProperty('--secondary-hover', secondaryHover);
    }
  }, [company]);
};