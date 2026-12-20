export default function Status({ value }) {
  return <span className={'pill pill-' + value.toLowerCase()}>{value}</span>;
}
