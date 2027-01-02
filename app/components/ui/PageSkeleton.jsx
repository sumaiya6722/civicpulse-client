
export default function PageSkeleton({ type = "dashboard" }) {
  if (type === "dashboard") {
    return (
      <div className="animate-pulse space-y-8">
        {/* Statistics cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="h-4 w-28 rounded bg-slate-200" />
              <div className="mt-6 h-8 w-16 rounded bg-slate-200" />
              <div className="mt-5 h-1 w-12 rounded bg-slate-200" />
            </div>
          ))}
        </div>

        {/* Summary panels */}
        <div className="grid gap-6 lg:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="mb-8 h-5 w-40 rounded bg-slate-200" />

              <div className="space-y-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i}>
                    <div className="mb-2 h-3 w-24 rounded bg-slate-200" />
                    <div className="h-2.5 w-full rounded bg-slate-200" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }



  if (type === "table") {
    return (
      <div className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Table heading */}
        <div className="border-b border-slate-200 px-5 py-4">
          <div className="h-5 w-36 rounded bg-slate-200" />
          <div className="mt-2 h-3 w-56 rounded bg-slate-100" />
        </div>

        {/* Table header */}
        <div className="grid grid-cols-7 gap-4 bg-slate-50 px-5 py-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-3 rounded bg-slate-200" />
          ))}
        </div>

        {/* Table rows */}
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="grid grid-cols-7 items-center gap-4 border-t border-slate-100 px-5 py-5"
          >
            <div className="space-y-2">
              <div className="h-3 w-full rounded bg-slate-200" />
              <div className="h-2 w-4/5 rounded bg-slate-100" />
            </div>

            <div className="h-3 w-3/4 rounded bg-slate-200" />
            <div className="h-3 w-full rounded bg-slate-200" />
            <div className="h-3 w-4/5 rounded bg-slate-200" />

            <div className="h-6 w-16 rounded-full bg-slate-200" />

            <div className="h-3 w-3/4 rounded bg-slate-200" />

            <div className="ml-auto h-8 w-14 rounded-lg bg-slate-200" />
          </div>
        ))}

        {/* Pagination */}
        <div className="flex justify-between border-t border-slate-200 px-5 py-4">
          <div className="h-4 w-40 rounded bg-slate-200" />
          <div className="h-8 w-24 rounded-lg bg-slate-200" />
        </div>

      </div>
    );
  }



  
if (type === "auth") {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
      <div className="w-full max-w-md animate-pulse rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        {/* Logo placeholder */}
        <div className="mx-auto h-12 w-12 rounded-xl bg-slate-200" />

        {/* Heading */}
        <div className="mx-auto mt-6 h-5 w-40 rounded bg-slate-200" />

        {/* Description */}
        <div className="mx-auto mt-3 h-3 w-56 rounded bg-slate-100" />

        {/* Loading indicator placeholder */}
        <div className="mx-auto mt-8 h-8 w-8 rounded-full border-4 border-slate-200 border-t-cyan-500 animate-spin" />

        <div className="mx-auto mt-4 h-3 w-36 rounded bg-slate-100" />

      </div>
    </div>
  );
}


  return null;
}
