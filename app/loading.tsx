export default function Loading() {
  return (
    <div className="min-h-screen flex items-start justify-center p-0 sm:p-4">
      <main
        aria-busy="true"
        className="w-full max-w-md bg-[#FFF4E6] sm:rounded-3xl sm:shadow-2xl overflow-hidden h-dvh sm:h-[844px] flex flex-col border-0 sm:border-4 sm:border-[#023820]/15"
      >
        <span className="sr-only" role="status">
          Loading menu…
        </span>
        <div className="bg-[#EE3F24] px-4 pt-4 pb-3 flex flex-col gap-3">
          <div className="h-6 w-32 rounded-full bg-[#023820]/25 animate-pulse" />
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FFEFCB]/80 animate-pulse" />
            <div className="h-6 w-48 rounded-md bg-[#FFEFCB]/60 animate-pulse" />
          </div>
          <div className="h-9 rounded-xl bg-[#FFEFCB]/80 animate-pulse" />
        </div>
        <div className="flex-1 flex">
          <div className="w-[78px] bg-[#FFEFCB] p-1 flex flex-col gap-1.5 pt-10">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-[58px] rounded-xl bg-[#FFF4E6] animate-pulse" />
            ))}
          </div>
          <div className="flex-1 p-3 flex flex-col gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-[100px] rounded-2xl bg-[#FFEFCB] animate-pulse" />
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
