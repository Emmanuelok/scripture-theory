import { notFound } from "next/navigation";

/**
 * Every address nobody has made a page for. Without this the "not here" page
 * is one drawn at build time, before the address is known, and its menus
 * would not match the ones the browser draws for /bible/anything.
 */
export default function Missing(): never {
  notFound();
}
