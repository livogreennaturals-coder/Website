/**
 * main.tsx — Application Entry Point
 *
 * This is the very first file that runs when the website loads.
 * It finds the <div id="root"> element in index.html and mounts
 * the entire React application (App component) inside it.
 *
 * Also imports index.css which applies all Tailwind CSS global styles.
 */
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
