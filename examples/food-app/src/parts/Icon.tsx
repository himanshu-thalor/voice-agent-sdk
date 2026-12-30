// The small line drawings beside the buttons at the top.
const lines = {
  basket: "M4 9h16l-1.6 10H5.6L4 9Zm4 0 3-6m5 6-3-6",
  heart: "M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20Z",
  orders: "M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6",
  cart: "M5 8h14l1 12H4L5 8Zm4 0V6a3 3 0 0 1 6 0v2",
};

export default function Icon({ name }: { name: keyof typeof lines }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={lines[name]} />
    </svg>
  );
}
