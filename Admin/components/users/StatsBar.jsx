export default function StatsBar({ stats }) {
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-md border border-teal lg:grid-cols-4">
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className={`border-line bg-surface ${index % 2 === 0 ? "border-r" : ""} ${
            index < 2 ? "border-b lg:border-b-0" : ""
          } lg:border-r lg:last:border-r-0`}
        >
          <dt className="bg-teal px-3 py-2 text-[11px] font-semibold tracking-[0.1em] text-white uppercase">
            {stat.label}
          </dt>
          <dd className="px-3 py-4 text-center text-xl font-semibold sm:text-2xl">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
