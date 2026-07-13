// Declare module for SVG files to resolve TypeScript import errors
declare module "*.svg" {
  const content: string;
  export default content;
}

// Declare module for PNG files to resolve TypeScript import errors
declare module "*.png" {
  const content: string;
  export default content;
}
declare module "*.css";