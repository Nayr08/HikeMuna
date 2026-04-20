export type Hike = {
  id: string;
  isReal?: boolean;
  name: string;
  location: string;
  date: string;
  duration: string;
  difficulty: "Easy" | "Moderate" | "Hard";
  slots: number;
  price: string;
  organizer: string;
  rating: string;
  distance: string;
  palette: string;
};

export type Organizer = {
  name: string;
  location: string;
  verified: boolean;
  rating: string;
  hikes: number;
};

export type Badge = {
  title: string;
  caption: string;
  icon: string;
  tone: string;
};

export const hikes: Hike[] = [
  {
    id: "mt-batulao-dayhike",
    name: "Mt. Batulao Dayhike",
    location: "Nasugbu, Batangas",
    date: "Apr 27",
    duration: "1 day",
    difficulty: "Easy",
    slots: 8,
    price: "P1,299",
    organizer: "Lakbay Bundok PH",
    rating: "4.9",
    distance: "12 km",
    palette: "from-[#f6c76c] via-[#b7c36b] to-[#1f5b45]",
  },
  {
    id: "mt-ulap-eco-trail",
    name: "Mt. Ulap Eco Trail",
    location: "Itogon, Benguet",
    date: "May 3",
    duration: "2D1N",
    difficulty: "Moderate",
    slots: 5,
    price: "P2,450",
    organizer: "Cordillera Trails",
    rating: "4.8",
    distance: "9 km",
    palette: "from-[#d9ecdd] via-[#7fa37a] to-[#164437]",
  },
  {
    id: "mt-pinatubo-crater-trek",
    name: "Mt. Pinatubo Crater Trek",
    location: "Capas, Tarlac",
    date: "May 12",
    duration: "1 day",
    difficulty: "Easy",
    slots: 11,
    price: "P1,850",
    organizer: "Tara Trails",
    rating: "4.7",
    distance: "7 km",
    palette: "from-[#e7d2a1] via-[#c1774f] to-[#2b5847]",
  },
  {
    id: "mt-daraitan-tinipak",
    name: "Mt. Daraitan + Tinipak",
    location: "Tanay, Rizal",
    date: "May 18",
    duration: "1 day",
    difficulty: "Hard",
    slots: 3,
    price: "P1,650",
    organizer: "Rizal Ridge Crew",
    rating: "4.9",
    distance: "14 km",
    palette: "from-[#f3df9d] via-[#71986c] to-[#113f33]",
  },
  {
    id: "mt-pulag-ambangeg",
    name: "Mt. Pulag Ambangeg",
    location: "Kabayan, Benguet",
    date: "Jun 1",
    duration: "2D1N",
    difficulty: "Moderate",
    slots: 6,
    price: "P3,200",
    organizer: "Amihan Hikers",
    rating: "5.0",
    distance: "16 km",
    palette: "from-[#f9d370] via-[#89a6a0] to-[#0f382f]",
  },
];

export const organizer: Organizer = {
  name: "Lakbay Bundok PH",
  location: "Batangas-based organizer",
  verified: true,
  rating: "4.9",
  hikes: 126,
};

export const badges: Badge[] = [
  { title: "First Summit", caption: "Completed 1 hike", icon: "^", tone: "bg-[#f6c76c]" },
  { title: "Ridge Ready", caption: "50 km tracked", icon: "M", tone: "bg-[#d8e3b1]" },
  { title: "Trail Buddy", caption: "3 reviews posted", icon: "*", tone: "bg-[#f2a766]" },
];

export type ActiveTab = "explore" | "map" | "post" | "progress" | "profile";

export const navItems: { id: ActiveTab; label: string }[] = [
  { id: "explore", label: "Explore" },
  { id: "map", label: "Map" },
  { id: "post", label: "Post" },
  { id: "progress", label: "Progress" },
  { id: "profile", label: "Profile" },
];

export function NavIcon({ id }: { id: ActiveTab }) {
  const commonProps = {
    className: "size-5",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.3",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (id === "explore") {
    return (
      <svg {...commonProps}>
        <path d="M4 11.5 12 5l8 6.5" />
        <path d="M6.5 10.5V20h11v-9.5" />
        <path d="M10 20v-5h4v5" />
      </svg>
    );
  }

  if (id === "map") {
    return (
      <svg {...commonProps}>
        <path d="m3 6 5-2 8 3 5-2v13l-5 2-8-3-5 2V6Z" />
        <path d="M8 4v13" />
        <path d="M16 7v13" />
      </svg>
    );
  }

  if (id === "post") {
    return (
      <svg {...commonProps}>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </svg>
    );
  }

  if (id === "progress") {
    return (
      <svg {...commonProps}>
        <path d="M5 19V9" />
        <path d="M12 19V5" />
        <path d="M19 19v-7" />
      </svg>
    );
  }

  return (
    <svg {...commonProps}>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20c1.5-4 12.5-4 14 0" />
    </svg>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  action,
  inverse = false,
}: {
  eyebrow?: string;
  title: string;
  action?: string;
  inverse?: boolean;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#c1774f]">
            {eyebrow}
          </p>
        ) : null}
        <h2 className={`text-xl font-black ${inverse ? "text-white" : "text-[#123b31]"}`}>
          {title}
        </h2>
      </div>
      {action ? (
        <button type="button" className="shrink-0 text-sm font-bold text-[#1f5b45]">
          {action}
        </button>
      ) : null}
    </div>
  );
}

export function SearchBar({
  value,
  onChange,
}: {
  value?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <label className="flex min-h-14 items-center gap-3 rounded-[28px] bg-white px-4 shadow-[0_18px_45px_rgba(38,61,48,0.12)] ring-1 ring-[#e7ddc9]">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f8efd8] text-[#1f5b45]">
        <svg
          aria-hidden="true"
          className="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4 4" />
        </svg>
      </span>
      <input
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-[#123b31] outline-none placeholder:text-[#8b988c]"
        placeholder="Search location, trail, organizer"
      />
    </label>
  );
}

export function DifficultyBadge({ difficulty }: { difficulty: Hike["difficulty"] }) {
  const styles = {
    Easy: "bg-[#d8e3b1] text-[#264c39]",
    Moderate: "bg-[#f6c76c] text-[#5a3b10]",
    Hard: "bg-[#f2a766] text-[#5f260f]",
  };

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-black ${styles[difficulty]}`}>
      {difficulty}
    </span>
  );
}

export function PriceTag({ price }: { price: string }) {
  return (
    <span className="rounded-full bg-[#123b31] px-3 py-1 text-sm font-black text-white">
      {price}
    </span>
  );
}

export function HikePhoto({ hike, compact = false }: { hike: Hike; compact?: boolean }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[24px] bg-gradient-to-br ${hike.palette} ${
        compact ? "h-28" : "h-52 sm:h-64"
      }`}
    >
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/35 to-transparent" />
      <div className="absolute -bottom-8 left-1/2 h-20 w-[120%] -translate-x-1/2 rounded-[50%] bg-[#123b31]/70" />
      <div className="absolute bottom-7 left-8 h-16 w-28 rounded-t-full bg-[#174e3f]/85" />
      <div className="absolute bottom-7 left-24 h-24 w-36 rounded-t-full bg-[#0f382f]/80" />
      <div className="absolute right-5 top-5 rounded-full bg-white/85 px-3 py-1 text-xs font-black text-[#123b31] backdrop-blur">
        {hike.location.split(",")[0]}
      </div>
    </div>
  );
}

export function HikeCard({
  hike,
  featured = false,
  selected = false,
  onSelect,
}: {
  hike: Hike;
  featured?: boolean;
  selected?: boolean;
  onSelect?: (hike: Hike) => void;
}) {
  const content = (
    <>
      <HikePhoto hike={hike} compact={!featured} />
      <div className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-black leading-tight text-[#123b31]">{hike.name}</h3>
            <p className="mt-1 text-sm font-semibold text-[#657365]">{hike.location}</p>
          </div>
          <PriceTag price={hike.price} />
        </div>
        <div className="flex flex-wrap gap-2">
          <DifficultyBadge difficulty={hike.difficulty} />
          <span className="rounded-full bg-[#f8efd8] px-3 py-1 text-xs font-black text-[#6d5b36]">
            {hike.date}
          </span>
          <span className="rounded-full bg-[#eef4e9] px-3 py-1 text-xs font-black text-[#46634d]">
            {hike.slots} slots left
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <MiniMetric label="Duration" value={hike.duration} />
          <MiniMetric label="Trail" value={hike.distance} />
          <MiniMetric label="Rating" value={hike.rating} />
        </div>
      </div>
    </>
  );

  const className = `w-full overflow-hidden rounded-[28px] bg-white text-left shadow-[0_18px_55px_rgba(35,54,43,0.12)] ring-1 ring-[#ebe1ce] transition ${
    featured ? "md:grid md:grid-cols-[1.05fr_0.95fr]" : ""
  } ${selected ? "ring-2 ring-[#f6c76c]" : "hover:-translate-y-0.5 hover:ring-[#d8c7a8]"}`;

  if (onSelect) {
    return (
      <button type="button" className={className} onClick={() => onSelect(hike)}>
        {content}
      </button>
    );
  }

  return (
    <article className={className}>{content}</article>
  );
}

export function StatCard({
  label,
  value,
  helper,
}: {
  label: string;
  value: string;
  helper: string;
}) {
  return (
    <div className="rounded-[24px] bg-white p-4 shadow-[0_14px_35px_rgba(35,54,43,0.09)] ring-1 ring-[#ebe1ce]">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#8a7a59]">{label}</p>
      <p className="mt-2 text-2xl font-black text-[#123b31]">{value}</p>
      <p className="mt-1 text-sm font-semibold text-[#657365]">{helper}</p>
    </div>
  );
}

export function BadgeCard({ badge }: { badge: Badge }) {
  return (
    <div className="flex min-w-40 items-center gap-3 rounded-[22px] bg-white p-3 shadow-[0_12px_30px_rgba(35,54,43,0.08)] ring-1 ring-[#ebe1ce]">
      <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${badge.tone} text-xl font-black text-[#123b31]`}>
        {badge.icon}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-black text-[#123b31]">{badge.title}</span>
        <span className="block text-xs font-semibold text-[#657365]">{badge.caption}</span>
      </span>
    </div>
  );
}

export function OrganizerCard({ data }: { data: Organizer }) {
  return (
    <article className="rounded-[26px] bg-white p-4 shadow-[0_18px_45px_rgba(35,54,43,0.1)] ring-1 ring-[#ebe1ce]">
      <div className="flex items-center gap-3">
        <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#1f5b45] text-lg font-black text-[#f6c76c]">
          LB
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-black text-[#123b31]">{data.name}</h3>
            {data.verified ? (
              <span className="rounded-full bg-[#d8e3b1] px-2.5 py-1 text-xs font-black text-[#264c39]">
                Verified
              </span>
            ) : null}
          </div>
          <p className="text-sm font-semibold text-[#657365]">{data.location}</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <MiniMetric label="Rating" value={data.rating} />
        <MiniMetric label="Hikes led" value={`${data.hikes}`} />
      </div>
    </article>
  );
}

export function BottomNav({
  activeTab,
  onTabChange,
}: {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}) {
  return (
    <nav className="fixed bottom-0 left-3 right-3 z-30 mx-auto max-w-5xl pb-3 lg:hidden">
      <div className="grid grid-cols-5 rounded-[28px] bg-[#123b31] p-2 shadow-[0_18px_40px_rgba(18,59,49,0.35)]">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onTabChange(item.id)}
            className={`grid h-14 place-items-center rounded-2xl ${
              item.id === activeTab
                ? "bg-[#f6c76c] text-[#123b31]"
                : "text-[#d8e3b1]"
            }`}
            aria-label={item.label}
          >
            <NavIcon id={item.id} />
          </button>
        ))}
      </div>
    </nav>
  );
}

export function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[#f8f3e8] px-3 py-2">
      <p className="truncate text-[11px] font-bold uppercase tracking-[0.08em] text-[#8a7a59]">
        {label}
      </p>
      <p className="truncate text-sm font-black text-[#123b31]">{value}</p>
    </div>
  );
}
