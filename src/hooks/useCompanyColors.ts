import { useEffect } from 'react';
import { Company } from '@/mocks/companies';

/**
 * Hook to dynamically inject company colors as CSS variables
 * This allows the entire app to use company-specific branding
 */
export const useCompanyColors = (company: Company | null) => {
  useEffect(() => {
    if (company) {
      // Convert hex to HSL for consistency with Tailwind
      const hexToHSL = (hex: string) => {
        // Remove # if present
        hex = hex.replace('#', '');
        
        // Convert hex to RGB
        const r = parseInt(hex.substring(0, 2), 16) / 255;
        const g = parseInt(hex.substring(2, 4), 16) / 255;
        const b = parseInt(hex.substring(4, 6), 16) / 255;

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h = 0, s = 0, l = (max + min) / 2;

        if (max !== min) {
          const d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          
          switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
          }
        }

        return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
      };

      // Set CSS variables for primary and secondary colors
      document.documentElement.style.setProperty("--primary", hexToHSL(company.primaryColor));
      document.documentElement.style.setProperty("--secondary", hexToHSL(company.secondaryColor));
      
      // Create hover variants (slightly lighter)
      const primaryHSL = hexToHSL(company.primaryColor);
      const secondaryHSL = hexToHSL(company.secondaryColor);
      
      // Increase lightness by 10% for hover states
      const adjustLightness = (hsl: string, adjustment: number) => {
        const [h, s, l] = hsl.split(' ');
        const lightness = parseInt(l) + adjustment;
        return `${h} ${s} ${Math.min(lightness, 95)}%`;
      };
      
      document.documentElement.style.setProperty("--primary-hover", adjustLightness(primaryHSL, 10));
      document.documentElement.style.setProperty("--secondary-hover", adjustLightness(secondaryHSL, 10));
    }
  }, [company]);
};
