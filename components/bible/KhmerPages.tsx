import OriginalPages from "./OriginalPages";

const parts = [{ url: "/scripture/khmer-ulb.pdf", first: 1, last: 1348 }];
export default function KhmerPages({ first, last }: { first: number; last: number }) {
  return <OriginalPages key={first + "-" + last} language="Khmer" count={1348} parts={parts} first={first} last={last} />;
}
