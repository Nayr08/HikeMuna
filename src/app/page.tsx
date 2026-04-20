"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, ReactNode, TouchEvent } from "react";
import type { User } from "@supabase/supabase-js";
import {
  BadgeCard,
  BottomNav,
  DifficultyBadge,
  HikeCard,
  HikePhoto,
  NavIcon,
  OrganizerCard,
  PriceTag,
  SearchBar,
  SectionHeader,
  StatCard,
  badges,
  hikes,
  navItems,
  organizer,
} from "@/components/hike-muna";
import type { ActiveTab, Hike } from "@/components/hike-muna";
import { MapLibreMap } from "@/components/maplibre-map";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const itinerary = [
  "03:30 AM meetup sa Cubao van terminal",
  "06:00 AM registration, guide briefing, warm-up",
  "09:30 AM summit socials and packed breakfast",
  "01:00 PM Tinipak side trip, wash-up, uwian",
];

const reminders = [
  "Bring 2L water and trail snacks",
  "Wear grippy shoes, gloves recommended",
  "No walk-in joiners without confirmation",
  "Leave no trace, respect local guides",
];

const reviews = [
  "Sulit, maayos ang pacing at briefing.",
  "Friendly guides, clear reminders, legit organizer.",
  "Good for first timers. Babalik kami!",
];

type ThreadPost = {
  id: string;
  author: string;
  handle: string;
  avatar: string;
  trail: string;
  location: string;
  time: string;
  caption: string;
  likes: number;
  replies: number;
  palette: string;
  imageUrl?: string;
};

const threadPosts: ThreadPost[] = [
  {
    id: "post-batulao-sunrise",
    author: "Mia Santos",
    handle: "@miahikes",
    avatar: "MS",
    trail: "Mt. Batulao Dayhike",
    location: "Nasugbu, Batangas",
    time: "12m",
    caption:
      "First solo joiner hike unlocked. Sobrang beginner-friendly ng pacing, and the ridge views were worth the early call time.",
    likes: 128,
    replies: 18,
    palette: "from-[#f6c76c] via-[#b7c36b] to-[#1f5b45]",
  },
  {
    id: "post-ulap-fog",
    author: "Jules Rivera",
    handle: "@ridgejules",
    avatar: "JR",
    trail: "Mt. Ulap Eco Trail",
    location: "Itogon, Benguet",
    time: "44m",
    caption:
      "Foggy morning, clean trail, solid guides. Bring layers because the wind near Gungal Rock gets real fast.",
    likes: 96,
    replies: 11,
    palette: "from-[#d9ecdd] via-[#7fa37a] to-[#164437]",
  },
  {
    id: "post-daraitan-river",
    author: "Bea Cruz",
    handle: "@beatrails",
    avatar: "BC",
    trail: "Mt. Daraitan + Tinipak",
    location: "Tanay, Rizal",
    time: "2h",
    caption:
      "Hard trail but super rewarding. Tinipak side trip after descent saved my legs. Hydrate early, hindi biro yung assault.",
    likes: 212,
    replies: 27,
    palette: "from-[#f3df9d] via-[#71986c] to-[#113f33]",
  },
  {
    id: "post-pinatubo-crater",
    author: "Nico Lim",
    handle: "@nicogoesout",
    avatar: "NL",
    trail: "Mt. Pinatubo Crater Trek",
    location: "Capas, Tarlac",
    time: "5h",
    caption:
      "Sulit for first timers and barkadas. The 4x4 ride made it feel like a full adventure before the actual trek.",
    likes: 174,
    replies: 20,
    palette: "from-[#e7d2a1] via-[#c1774f] to-[#2b5847]",
  },
];

type DataSource = "sample" | "supabase";
type HikeRow = {
  id: string;
  title: string | null;
  location_name: string | null;
  province: string | null;
  difficulty: string | null;
  price_cents: number | null;
  date_start: string | null;
  duration_text: string | null;
  slots_available: number | null;
  distance_km: number | null;
  status: string | null;
};

type AppMessage = {
  tone: "success" | "error" | "info";
  text: string;
};

type CreateHikeFormData = {
  organizationName: string;
  title: string;
  description: string;
  locationName: string;
  province: string;
  difficulty: "easy" | "moderate" | "hard";
  price: string;
  dateStart: string;
  duration: string;
  slots: string;
  distanceKm: string;
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("explore");
  const [selectedHike, setSelectedHike] = useState<Hike>(hikes[0]);
  const [appHikes, setAppHikes] = useState<Hike[]>(isSupabaseConfigured ? [] : hikes);
  const [searchQuery, setSearchQuery] = useState("");
  const [detailOpen, setDetailOpen] = useState(false);
  const [showOrganizer, setShowOrganizer] = useState(false);
  const [dataSource, setDataSource] = useState<DataSource>("sample");
  const [user, setUser] = useState<User | null>(null);
  const [message, setMessage] = useState<AppMessage | null>(null);
  const [isLoadingHikes, setIsLoadingHikes] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      if (data.user) {
        ensureProfile(data.user);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        ensureProfile(session.user);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function loadHikes() {
      if (!supabase) {
        return;
      }

      setIsLoadingHikes(true);
      const { data, error } = await supabase
        .from("hikes")
        .select(
          "id,title,location_name,province,difficulty,price_cents,date_start,duration_text,slots_available,distance_km,status"
        )
        .in("status", ["published", "completed"])
        .order("date_start", { ascending: true })
        .limit(12);

      if (error) {
        setMessage({ tone: "error", text: error.message });
        setIsLoadingHikes(false);
        return;
      }

      if (!data?.length) {
        setAppHikes([]);
        setDataSource("supabase");
        setIsLoadingHikes(false);
        return;
      }

      const palettes = hikes.map((hike) => hike.palette);
      const mappedHikes: Hike[] = (data as HikeRow[]).map((hike, index) =>
        mapHikeRow(hike, palettes[index % palettes.length])
      );

      setAppHikes(mappedHikes);
      setSelectedHike(mappedHikes[0]);
      setDataSource("supabase");
      setIsLoadingHikes(false);
    }

    loadHikes();
  }, []);

  const filteredHikes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
      return appHikes;
    }

    return appHikes.filter((hike) =>
      [hike.name, hike.location, hike.organizer, hike.difficulty]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [appHikes, searchQuery]);

  const canShowSelectedHike =
    dataSource === "sample" || appHikes.some((hike) => hike.id === selectedHike.id);

  function handleTabChange(tab: ActiveTab) {
    setActiveTab(tab);
    setDetailOpen(false);
    if (tab !== "profile") {
      setShowOrganizer(false);
    }
  }

  function handleHikeSelect(hike: Hike) {
    setSelectedHike(hike);
    setDetailOpen(true);
    setActiveTab("explore");
  }

  async function refreshHikes() {
    if (!supabase) {
      return;
    }

    const { data, error } = await supabase
      .from("hikes")
      .select(
        "id,title,location_name,province,difficulty,price_cents,date_start,duration_text,slots_available,distance_km,status"
      )
      .in("status", ["published", "completed"])
      .order("date_start", { ascending: true })
      .limit(12);

    if (error) {
      setMessage({ tone: "error", text: error.message });
      return;
    }

    const palettes = hikes.map((hike) => hike.palette);
    const mappedHikes = ((data ?? []) as HikeRow[]).map((hike, index) =>
      mapHikeRow(hike, palettes[index % palettes.length])
    );
    setAppHikes(mappedHikes);
    setSelectedHike((current) => mappedHikes.find((hike) => hike.id === current.id) ?? mappedHikes[0] ?? hikes[0]);
    setDataSource("supabase");
  }

  async function handleAuth(email: string, password: string, mode: "sign-in" | "sign-up") {
    if (!supabase) {
      setMessage({ tone: "error", text: "Add Supabase URL and anon key in .env.local first." });
      return;
    }

    const action =
      mode === "sign-in"
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({ email, password });

    const { data, error } = await action;

    if (error) {
      setMessage({ tone: "error", text: error.message });
      return;
    }

    if (data.user) {
      await ensureProfile(data.user);
    }

    setMessage({
      tone: "success",
      text:
        mode === "sign-up"
          ? "Account created. If email confirmation is enabled, check your inbox before signing in."
          : "Signed in. You can now join hikes, post, and manage your profile.",
    });
  }

  async function handleSignOut() {
    if (!supabase) {
      return;
    }

    await supabase.auth.signOut();
    setUser(null);
    setMessage({ tone: "info", text: "Signed out." });
  }

  async function handleJoinHike(hike: Hike) {
    if (!supabase || !isSupabaseConfigured) {
      setMessage({ tone: "error", text: "Connect Supabase first before joining hikes." });
      return;
    }

    if (!user) {
      setActiveTab("profile");
      setDetailOpen(false);
      setMessage({ tone: "info", text: "Sign in first, then you can join this hike." });
      return;
    }

    if (!hike.isReal) {
      setMessage({ tone: "error", text: "This is sample data. Create or publish a real hike first." });
      return;
    }

    await ensureProfile(user);

    const { error } = await supabase.from("bookings").insert({
      hike_id: hike.id,
      hiker_id: user.id,
      participants_count: 1,
      status: "pending",
    });

    if (error) {
      setMessage({
        tone: "error",
        text: error.code === "23505" ? "You already joined this hike." : error.message,
      });
      return;
    }

    setMessage({ tone: "success", text: `Join request sent for ${hike.name}.` });
  }

  async function handleCreateHike(form: CreateHikeFormData) {
    if (!supabase) {
      setMessage({ tone: "error", text: "Add Supabase URL and anon key in .env.local first." });
      return;
    }

    if (!user) {
      setMessage({ tone: "info", text: "Sign in first to create organizer hikes." });
      setActiveTab("profile");
      return;
    }

    const organizerId = await ensureOrganizerProfile(user, form.organizationName);

    if (!organizerId) {
      return;
    }

    const slots = Number(form.slots);
    const price = Number(form.price);
    const distance = Number(form.distanceKm);

    const { error } = await supabase.from("hikes").insert({
      organizer_id: organizerId,
      title: form.title,
      slug: `${form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${Date.now()}`,
      description: form.description,
      location_name: form.locationName,
      province: form.province,
      difficulty: form.difficulty,
      price_cents: Math.round(price * 100),
      date_start: new Date(form.dateStart).toISOString(),
      duration_text: form.duration,
      slots_total: slots,
      slots_available: slots,
      distance_km: distance,
      itinerary: [
        "Meetup and registration",
        "Guide briefing and warm-up",
        "Trail hike and summit socials",
        "Descent, wash-up, and uwian",
      ],
      requirements: ["Valid ID", "2L water", "Trail snacks", "Proper hiking shoes"],
      safety_notes: ["Follow local guides", "Leave no trace", "No walk-in joiners"],
      status: "published",
    });

    if (error) {
      setMessage({ tone: "error", text: error.message });
      return;
    }

    setMessage({ tone: "success", text: "Hike published. It is now visible in Explore." });
    await refreshHikes();
    setActiveTab("explore");
    setShowOrganizer(false);
  }

  async function handleSavePost(caption: string) {
    if (!supabase) {
      setMessage({ tone: "error", text: "Connect Supabase first before posting." });
      return;
    }

    if (!user) {
      setMessage({ tone: "info", text: "Sign in first to post your hike story." });
      setActiveTab("profile");
      return;
    }

    await ensureProfile(user);

    const { error } = await supabase.from("posts").insert({
      author_id: user.id,
      hike_id: selectedHike.isReal ? selectedHike.id : null,
      caption,
      rating: 5,
    });

    if (error) {
      setMessage({ tone: "error", text: error.message });
      return;
    }

    setMessage({ tone: "success", text: "Post saved to Supabase." });
  }

  async function ensureProfile(currentUser: User) {
    if (!supabase) {
      return;
    }

    const { data } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", currentUser.id)
      .maybeSingle();

    if (data) {
      return;
    }

    const fallbackName = currentUser.email?.split("@")[0] ?? "HikeMuna Hiker";

    await supabase.from("profiles").insert({
      id: currentUser.id,
      role: "hiker",
      full_name: fallbackName,
      username: `${fallbackName.replace(/[^a-zA-Z0-9]/g, "").toLowerCase()}-${currentUser.id.slice(0, 6)}`,
    });
  }

  async function ensureOrganizerProfile(currentUser: User, organizationName: string) {
    if (!supabase) {
      return null;
    }

    await ensureProfile(currentUser);

    const { data: existing, error: existingError } = await supabase
      .from("organizer_profiles")
      .select("id")
      .eq("profile_id", currentUser.id)
      .maybeSingle();

    if (existingError) {
      setMessage({ tone: "error", text: existingError.message });
      return null;
    }

    if (existing?.id) {
      return existing.id as string;
    }

    const { error: roleError } = await supabase
      .from("profiles")
      .update({ role: "organizer" })
      .eq("id", currentUser.id);

    if (roleError) {
      setMessage({ tone: "error", text: roleError.message });
      return null;
    }

    const { data, error } = await supabase
      .from("organizer_profiles")
      .insert({
        profile_id: currentUser.id,
        organization_name: organizationName,
        description: "HikeMuna organizer",
        verified: false,
        verification_status: "pending",
      })
      .select("id")
      .single();

    if (error) {
      setMessage({ tone: "error", text: error.message });
      return null;
    }

    return data.id as string;
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f6f0e4] text-[#123b31]">
      <div className="mx-auto w-full px-4 pb-28 pt-4 sm:px-6 lg:px-8 lg:pb-8 lg:pt-6">
        <DesktopHeader
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onOrganizerOpen={() => {
            setActiveTab("profile");
            setShowOrganizer(true);
          }}
        />
        <StatusMessage message={message} onClose={() => setMessage(null)} />

        <div className="lg:hidden">
          <MobileView
            activeTab={activeTab}
            selectedHike={selectedHike}
            hikes={filteredHikes}
            searchQuery={searchQuery}
            isLoadingHikes={isLoadingHikes}
            user={user}
            detailOpen={detailOpen}
            showOrganizer={showOrganizer}
            onBackToExplore={() => setDetailOpen(false)}
            onHikeSelect={handleHikeSelect}
            onSearchChange={setSearchQuery}
            onAuth={handleAuth}
            onSignOut={handleSignOut}
            onJoinHike={handleJoinHike}
            onCreateHike={handleCreateHike}
            onSavePost={handleSavePost}
            onOrganizerOpen={() => setShowOrganizer(true)}
            onOrganizerClose={() => setShowOrganizer(false)}
          />
        </div>

        <DesktopView
          activeTab={activeTab}
          selectedHike={selectedHike}
          hikes={filteredHikes}
          searchQuery={searchQuery}
          isLoadingHikes={isLoadingHikes}
          user={user}
          showOrganizer={showOrganizer}
          canShowSelectedHike={canShowSelectedHike}
          onSearchChange={setSearchQuery}
          onHikeSelect={(hike) => {
            setSelectedHike(hike);
            setActiveTab("explore");
          }}
          onAuth={handleAuth}
          onSignOut={handleSignOut}
          onJoinHike={handleJoinHike}
          onCreateHike={handleCreateHike}
          onSavePost={handleSavePost}
          onOrganizerOpen={() => {
            setActiveTab("profile");
            setShowOrganizer(true);
          }}
          onOrganizerClose={() => setShowOrganizer(false)}
        />
      </div>

      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
    </main>
  );
}

function DesktopHeader({
  activeTab,
  onTabChange,
  onOrganizerOpen,
}: {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOrganizerOpen: () => void;
}) {
  return (
    <header className="mb-5 hidden items-center justify-between gap-4 lg:flex">
      <div>
        <p className="text-sm font-bold text-[#657365]">HikeMuna</p>
        <h1 className="text-3xl font-black tracking-normal text-[#123b31]">
          Tara, hike muna.
        </h1>
      </div>
      <nav className="flex rounded-[26px] bg-[#123b31] p-2 shadow-[0_18px_40px_rgba(18,59,49,0.18)]">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onTabChange(item.id)}
            className={`grid size-12 place-items-center rounded-2xl transition ${
              activeTab === item.id ? "bg-[#f6c76c] text-[#123b31]" : "text-[#d8e3b1]"
            }`}
            aria-label={item.label}
          >
            <NavIcon id={item.id} />
          </button>
        ))}
      </nav>
      <button
        type="button"
        onClick={onOrganizerOpen}
        className="h-12 rounded-[22px] bg-[#1f5b45] px-5 text-sm font-black text-white shadow-[0_14px_30px_rgba(31,91,69,0.22)]"
      >
        Organizer view
      </button>
    </header>
  );
}

function StatusMessage({
  message,
  onClose,
}: {
  message: AppMessage | null;
  onClose: () => void;
}) {
  if (!message) {
    return null;
  }

  const styles = {
    success: "bg-[#d8e3b1] text-[#123b31]",
    error: "bg-[#f2a766] text-[#4b1e0c]",
    info: "bg-white text-[#123b31]",
  };

  return (
    <div
      className={`mb-5 flex items-start justify-between gap-4 rounded-[24px] p-4 text-sm font-bold shadow-[0_14px_35px_rgba(35,54,43,0.1)] ring-1 ring-[#ebe1ce] ${styles[message.tone]}`}
    >
      <p>{message.text}</p>
      <button type="button" onClick={onClose} className="shrink-0 font-black">
        Close
      </button>
    </div>
  );
}

function DesktopView({
  activeTab,
  selectedHike,
  hikes,
  searchQuery,
  isLoadingHikes,
  user,
  showOrganizer,
  canShowSelectedHike,
  onSearchChange,
  onHikeSelect,
  onAuth,
  onSignOut,
  onJoinHike,
  onCreateHike,
  onSavePost,
  onOrganizerOpen,
  onOrganizerClose,
}: {
  activeTab: ActiveTab;
  selectedHike: Hike;
  hikes: Hike[];
  searchQuery: string;
  isLoadingHikes: boolean;
  user: User | null;
  showOrganizer: boolean;
  canShowSelectedHike: boolean;
  onSearchChange: (value: string) => void;
  onHikeSelect: (hike: Hike) => void;
  onAuth: (email: string, password: string, mode: "sign-in" | "sign-up") => void;
  onSignOut: () => void;
  onJoinHike: (hike: Hike) => void;
  onCreateHike: (form: CreateHikeFormData) => void;
  onSavePost: (caption: string) => void;
  onOrganizerOpen: () => void;
  onOrganizerClose: () => void;
}) {
  if (activeTab === "map") {
    return (
      <div className="hidden lg:block">
        {canShowSelectedHike ? <MapScreen selectedHike={selectedHike} /> : <EmptyHikes />}
      </div>
    );
  }

  if (activeTab === "post") {
    return (
      <div className="hidden lg:block">
        <PostScreen onSavePost={onSavePost} />
      </div>
    );
  }

  if (activeTab === "progress") {
    return (
      <div className="hidden lg:block">
        <ProgressScreen compact={false} />
      </div>
    );
  }

  if (activeTab === "profile") {
    return (
      <div className="hidden lg:block">
        {showOrganizer ? (
          <OrganizerDashboard onClose={onOrganizerClose} onCreateHike={onCreateHike} />
        ) : (
          <ProfileScreen
            user={user}
            onAuth={onAuth}
            onSignOut={onSignOut}
            onOrganizerOpen={onOrganizerOpen}
          />
        )}
      </div>
    );
  }

  return (
    <div className="hidden gap-5 lg:grid lg:grid-cols-[minmax(330px,390px)_minmax(430px,1fr)_minmax(300px,350px)] xl:gap-6">
      <div className="min-h-0">
        <ExploreScreen
          selectedHike={selectedHike}
          hikes={hikes}
          searchQuery={searchQuery}
          isLoadingHikes={isLoadingHikes}
          onSearchChange={onSearchChange}
          onHikeSelect={onHikeSelect}
        />
      </div>

      <div className="min-h-0">
        {canShowSelectedHike ? (
          <HikeDetailPanel hike={selectedHike} onJoinHike={onJoinHike} />
        ) : (
          <EmptyHikes />
        )}
      </div>

      <aside className="space-y-5">
        <ProgressSummary />
        <OrganizerPreview onOpen={onOrganizerOpen} />
      </aside>
    </div>
  );
}

function MobileView({
  activeTab,
  selectedHike,
  hikes,
  searchQuery,
  isLoadingHikes,
  user,
  detailOpen,
  showOrganizer,
  onBackToExplore,
  onHikeSelect,
  onSearchChange,
  onAuth,
  onSignOut,
  onJoinHike,
  onCreateHike,
  onSavePost,
  onOrganizerOpen,
  onOrganizerClose,
}: {
  activeTab: ActiveTab;
  selectedHike: Hike;
  hikes: Hike[];
  searchQuery: string;
  isLoadingHikes: boolean;
  user: User | null;
  detailOpen: boolean;
  showOrganizer: boolean;
  onBackToExplore: () => void;
  onHikeSelect: (hike: Hike) => void;
  onSearchChange: (value: string) => void;
  onAuth: (email: string, password: string, mode: "sign-in" | "sign-up") => void;
  onSignOut: () => void;
  onJoinHike: (hike: Hike) => void;
  onCreateHike: (form: CreateHikeFormData) => void;
  onSavePost: (caption: string) => void;
  onOrganizerOpen: () => void;
  onOrganizerClose: () => void;
}) {
  if (activeTab === "explore" && detailOpen) {
    return (
      <ScreenFrame>
        <button
          type="button"
          onClick={onBackToExplore}
          className="mb-4 h-11 rounded-[20px] bg-white px-4 text-sm font-black text-[#1f5b45] shadow-[0_10px_28px_rgba(35,54,43,0.09)] ring-1 ring-[#ebe1ce]"
        >
          Back to Explore
        </button>
        <HikeDetailPanel hike={selectedHike} onJoinHike={onJoinHike} />
      </ScreenFrame>
    );
  }

  if (activeTab === "map") {
    return (
      <ScreenFrame>
        <MapScreen selectedHike={selectedHike} />
      </ScreenFrame>
    );
  }

  if (activeTab === "post") {
    return (
      <ScreenFrame>
        <PostScreen onSavePost={onSavePost} />
      </ScreenFrame>
    );
  }

  if (activeTab === "progress") {
    return (
      <ScreenFrame>
        <ProgressScreen />
      </ScreenFrame>
    );
  }

  if (activeTab === "profile") {
    return (
      <ScreenFrame>
        {showOrganizer ? (
          <OrganizerDashboard onClose={onOrganizerClose} onCreateHike={onCreateHike} />
        ) : (
          <ProfileScreen
            user={user}
            onAuth={onAuth}
            onSignOut={onSignOut}
            onOrganizerOpen={onOrganizerOpen}
          />
        )}
      </ScreenFrame>
    );
  }

  return (
    <ScreenFrame>
      <ExploreScreen
        selectedHike={selectedHike}
        hikes={hikes}
        searchQuery={searchQuery}
        isLoadingHikes={isLoadingHikes}
        onSearchChange={onSearchChange}
        onHikeSelect={onHikeSelect}
      />
    </ScreenFrame>
  );
}

function ScreenFrame({ children }: { children: ReactNode }) {
  return <div className="w-full space-y-5">{children}</div>;
}

function ExploreScreen({
  selectedHike,
  hikes,
  searchQuery,
  isLoadingHikes,
  onSearchChange,
  onHikeSelect,
}: {
  selectedHike: Hike;
  hikes: Hike[];
  searchQuery: string;
  isLoadingHikes: boolean;
  onSearchChange: (value: string) => void;
  onHikeSelect: (hike: Hike) => void;
}) {
  const featuredHike = hikes[0];
  const budgetHikes = hikes.slice(1);
  const nearbyHikes = hikes.slice(0, 3);

  return (
    <section className="space-y-5">
      <div className="rounded-[34px] bg-[#123b31] p-5 text-white shadow-[0_24px_70px_rgba(18,59,49,0.2)]">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#d8e3b1]">Kumusta, Mia</p>
            <h2 className="mt-1 text-4xl font-black leading-none tracking-normal">
              Tara, hike muna.
            </h2>
          </div>
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#f6c76c] font-black text-[#123b31]">
            HM
          </div>
        </div>
        <div className="mt-5">
          <SearchBar value={searchQuery} onChange={onSearchChange} />
        </div>
      </div>

      {featuredHike ? (
        <section>
          <SectionHeader eyebrow="Featured" title="Weekend pick" action="View all" />
          <HikeCard
            hike={featuredHike}
            featured
            selected={selectedHike.id === featuredHike.id}
            onSelect={onHikeSelect}
          />
        </section>
      ) : isLoadingHikes ? (
        <section className="rounded-[28px] bg-white p-5 text-center shadow-[0_18px_55px_rgba(35,54,43,0.1)] ring-1 ring-[#ebe1ce]">
          <h2 className="text-xl font-black text-[#123b31]">Loading hikes</h2>
          <p className="mt-2 text-sm font-semibold text-[#657365]">
            Checking your Supabase published hikes.
          </p>
        </section>
      ) : (
        <EmptyHikes />
      )}

      {budgetHikes.length ? (
        <section>
          <SectionHeader title="Budget-friendly hikes" action="See more" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {budgetHikes.map((hike) => (
              <HikeCard
                key={hike.id}
                hike={hike}
                selected={selectedHike.id === hike.id}
                onSelect={onHikeSelect}
              />
            ))}
          </div>
        </section>
      ) : null}

      {nearbyHikes.length ? (
        <section>
          <SectionHeader title="Nearby hikes" />
          <div className="space-y-3">
            {nearbyHikes.map((hike) => (
            <button
              type="button"
              key={`${hike.id}-nearby`}
              onClick={() => onHikeSelect(hike)}
              className="flex w-full items-center gap-3 rounded-[24px] bg-white p-3 text-left shadow-[0_12px_30px_rgba(35,54,43,0.08)] ring-1 ring-[#ebe1ce]"
            >
              <div className={`size-16 shrink-0 rounded-2xl bg-gradient-to-br ${hike.palette}`} />
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-black text-[#123b31]">{hike.name}</h3>
                <p className="truncate text-sm font-semibold text-[#657365]">{hike.location}</p>
              </div>
              <PriceTag price={hike.price} />
            </button>
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}

function EmptyHikes() {
  return (
    <section className="rounded-[28px] bg-white p-5 text-center shadow-[0_18px_55px_rgba(35,54,43,0.1)] ring-1 ring-[#ebe1ce]">
      <h2 className="text-xl font-black text-[#123b31]">No hikes found</h2>
      <p className="mt-2 text-sm font-semibold text-[#657365]">
        Try another search or publish your first hike in Supabase.
      </p>
    </section>
  );
}

function HikeDetailPanel({
  hike,
  onJoinHike,
}: {
  hike: Hike;
  onJoinHike: (hike: Hike) => void;
}) {
  return (
    <section className="relative overflow-hidden rounded-[34px] bg-white shadow-[0_22px_70px_rgba(35,54,43,0.13)] ring-1 ring-[#ebe1ce]">
      <HikePhoto hike={hike} />
      <div className="space-y-5 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[#c1774f]">
              Hike details
            </p>
            <h2 className="mt-1 text-2xl font-black leading-tight text-[#123b31]">
              {hike.name}
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#657365]">{hike.location}</p>
          </div>
          <PriceTag price={hike.price} />
        </div>

        <div className="flex flex-wrap gap-2">
          <DifficultyBadge difficulty={hike.difficulty} />
          {[hike.date, hike.duration, `${hike.slots} slots`, hike.distance].map((item) => (
            <span
              key={item}
              className="rounded-full bg-[#f8efd8] px-3 py-1 text-xs font-black text-[#6d5b36]"
            >
              {item}
            </span>
          ))}
        </div>

        <OrganizerCard data={organizer} />

        <div>
          <SectionHeader title="Short itinerary" />
          <ol className="space-y-3">
            {itinerary.map((item, index) => (
              <li key={item} className="flex gap-3 text-sm font-semibold text-[#516354]">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#d8e3b1] text-xs font-black text-[#123b31]">
                  {index + 1}
                </span>
                <span className="pt-1">{item}</span>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <SectionHeader title="Safety reminders" />
          <div className="grid gap-2 sm:grid-cols-2">
            {reminders.map((item) => (
              <div key={item} className="flex items-center gap-2 rounded-2xl bg-[#f8f3e8] p-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#1f5b45] text-[10px] font-black text-white">
                  OK
                </span>
                <p className="text-sm font-bold text-[#516354]">{item}</p>
              </div>
            ))}
          </div>
        </div>

        <MapPreview hike={hike} />
      </div>
      <div className="sticky bottom-[92px] z-20 bg-white/90 p-4 backdrop-blur lg:bottom-0">
        <button
          type="button"
          onClick={() => onJoinHike(hike)}
          className="h-14 w-full rounded-[24px] bg-[#f6c76c] text-base font-black text-[#123b31] shadow-[0_14px_30px_rgba(246,199,108,0.38)]"
        >
          Join Hike
        </button>
      </div>
    </section>
  );
}

function MapScreen({ selectedHike }: { selectedHike: Hike }) {
  return <MapLibreMap hike={selectedHike} />;
}

function MapPreview({ hike, tall = false }: { hike: Hike; tall?: boolean }) {
  return (
    <div className="overflow-hidden rounded-[30px] bg-[#e7ddc9] p-4 shadow-[0_16px_45px_rgba(35,54,43,0.08)] ring-1 ring-[#d8c7a8]">
      <div className={`relative rounded-[24px] bg-[#f8f3e8] ${tall ? "h-[430px]" : "h-44"}`}>
        <div className="absolute left-[10%] top-[22%] h-[45%] w-[76%] rounded-full border-4 border-dashed border-[#8aa16e]" />
        <div className="absolute left-[28%] top-[42%] h-[38%] w-[50%] rounded-full border-4 border-dashed border-[#c1774f]" />
        <div className="absolute bottom-7 right-8 grid size-12 place-items-center rounded-full bg-[#c1774f] text-sm font-black text-white">
          Pin
        </div>
        <div className="absolute left-5 top-5 rounded-full bg-white px-3 py-1 text-xs font-black text-[#123b31]">
          {hike.location}
        </div>
      </div>
    </div>
  );
}

function PostScreen({ onSavePost }: { onSavePost: (caption: string) => void }) {
  const [caption, setCaption] = useState(
    "Grabe yung sunrise. Sulit ang ahon, beginner-friendly pa."
  );
  const [posts, setPosts] = useState(threadPosts);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshedAt, setRefreshedAt] = useState("Now");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const feedRef = useRef<HTMLDivElement | null>(null);
  const touchStartY = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function publishPost() {
    const cleanCaption = caption.trim();

    if (!cleanCaption) {
      return;
    }

    const newPost: ThreadPost = {
      id: `local-${Date.now()}`,
      author: "You",
      handle: "@hikemuna",
      avatar: "YO",
      trail: "Mt. Batulao Dayhike",
      location: "Nasugbu, Batangas",
      time: "now",
      caption: cleanCaption,
      likes: 0,
      replies: 0,
      palette: "from-[#f6c76c] via-[#b7c36b] to-[#1f5b45]",
      imageUrl: attachedImage ?? undefined,
    };

    setPosts((current) => [newPost, ...current]);
    onSavePost(cleanCaption);
    setCaption("");
    setAttachedImage(null);
  }

  function handleImageSelect(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setAttachedImage(URL.createObjectURL(file));
    event.target.value = "";
  }

  function refreshFeed() {
    setIsRefreshing(true);
    setRefreshedAt("Refreshing");

    window.setTimeout(() => {
      setPosts((current) => [...current].sort((a, b) => a.id.localeCompare(b.id)));
      setIsRefreshing(false);
      setPullDistance(0);
      setRefreshedAt("Just now");
    }, 650);
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    if (feedRef.current?.scrollTop === 0 && !isRefreshing) {
      touchStartY.current = event.touches[0].clientY;
    }
  }

  function handleTouchMove(event: TouchEvent<HTMLDivElement>) {
    if (touchStartY.current === null || !feedRef.current || feedRef.current.scrollTop > 0) {
      return;
    }

    const distance = event.touches[0].clientY - touchStartY.current;

    if (distance > 0) {
      setPullDistance(Math.min(distance, 96));
    }
  }

  function handleTouchEnd() {
    if (pullDistance > 68) {
      refreshFeed();
    } else {
      setPullDistance(0);
    }

    touchStartY.current = null;
  }

  return (
    <section className="-mx-4 overflow-hidden bg-[#f8f3e8] shadow-[0_22px_70px_rgba(35,54,43,0.1)] ring-1 ring-[#ebe1ce] sm:mx-0 sm:rounded-[34px]">
      <div className="bg-[#123b31] p-5 text-white">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[#f6c76c]">
              Trail threads
            </p>
            <h2 className="mt-1 text-3xl font-black leading-tight">Post</h2>
          </div>
          <span className="rounded-full bg-white/12 px-3 py-1 text-xs font-black text-[#d8e3b1]">
            {refreshedAt}
          </span>
        </div>
      </div>

      <div
        ref={feedRef}
        className="h-[calc(100vh-8.75rem)] overflow-y-auto overscroll-contain p-4 lg:h-[calc(100vh-9rem)]"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="grid place-items-center overflow-hidden text-xs font-black uppercase tracking-[0.14em] text-[#1f5b45] transition-[height]"
          style={{ height: isRefreshing ? 48 : pullDistance }}
        >
          {isRefreshing ? "Refreshing feed" : pullDistance > 68 ? "Release to refresh" : "Pull to refresh"}
        </div>

        <div className="rounded-[30px] bg-white p-4 shadow-[0_18px_45px_rgba(35,54,43,0.1)] ring-1 ring-[#ebe1ce]">
          <div className="flex gap-3">
            <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#f6c76c] text-sm font-black text-[#123b31]">
              YO
            </div>
            <div className="min-w-0 flex-1">
              <div className="rounded-2xl bg-[#f8f3e8] px-4 py-3 text-sm font-bold text-[#657365]">
                Trail: Mt. Batulao Dayhike
              </div>
              <textarea
                value={caption}
                onChange={(event) => setCaption(event.target.value)}
                className="mt-3 min-h-24 w-full resize-none rounded-2xl bg-[#f8f3e8] px-4 py-3 text-sm font-bold text-[#123b31] outline-none placeholder:text-[#8b988c]"
                placeholder="What's on your mind?"
              />
              {attachedImage ? (
                <div
                  className="mt-3 h-52 rounded-[24px] bg-cover bg-center ring-1 ring-[#ebe1ce]"
                  style={{ backgroundImage: `url(${attachedImage})` }}
                >
                  <button
                    type="button"
                    onClick={() => setAttachedImage(null)}
                    className="m-3 rounded-full bg-white px-3 py-1 text-xs font-black text-[#123b31] shadow-[0_8px_20px_rgba(35,54,43,0.18)]"
                  >
                    Remove
                  </button>
                </div>
              ) : null}
              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="flex gap-2 text-[#1f5b45]">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageSelect}
                  />
                  <ThreadIcon
                    label="Add photo"
                    onClick={() => fileInputRef.current?.click()}
                    path="M4 7h3l1.5-2h7L17 7h3v12H4V7Z M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
                  />
                  <ThreadIcon label="Trail" path="M4 18c3-8 5-8 8 0s5 8 8 0 M6 6h.01 M18 6h.01" />
                </div>
                <button
                  type="button"
                  onClick={publishPost}
                  className="h-11 rounded-[20px] bg-[#1f5b45] px-5 text-sm font-black text-white"
                >
                  Post
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          {posts.map((post) => (
            <ThreadPostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ThreadIcon({
  label,
  path,
  onClick,
}: {
  label: string;
  path: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-10 place-items-center rounded-2xl bg-[#d8e3b1]"
    >
      <svg
        aria-hidden="true"
        className="size-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={path} />
      </svg>
    </button>
  );
}

function ThreadPostCard({ post }: { post: ThreadPost }) {
  return (
    <article className="rounded-[30px] bg-white p-4 shadow-[0_18px_45px_rgba(35,54,43,0.1)] ring-1 ring-[#ebe1ce]">
      <div className="flex gap-3">
        <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#123b31] text-sm font-black text-[#f6c76c]">
          {post.avatar}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="font-black text-[#123b31]">{post.author}</h3>
            <span className="text-sm font-bold text-[#657365]">{post.handle}</span>
            <span className="text-sm font-bold text-[#8a7a59]">{post.time}</span>
          </div>
          <p className="mt-1 text-xs font-black uppercase tracking-[0.12em] text-[#c1774f]">
            {post.trail} - {post.location}
          </p>
          <p className="mt-3 text-sm font-semibold leading-6 text-[#516354]">{post.caption}</p>
          <div
            className={`mt-4 h-36 rounded-[24px] ${
              post.imageUrl ? "bg-cover bg-center" : `bg-gradient-to-br ${post.palette}`
            }`}
            style={post.imageUrl ? { backgroundImage: `url(${post.imageUrl})` } : undefined}
          >
            <div className="relative h-full overflow-hidden rounded-[24px]">
              {!post.imageUrl ? (
                <>
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-[#123b31]/75" />
                  <div className="absolute bottom-7 left-8 h-16 w-28 rounded-t-full bg-[#174e3f]/85" />
                  <div className="absolute bottom-7 left-24 h-24 w-36 rounded-t-full bg-[#0f382f]/80" />
                </>
              ) : null}
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm font-black text-[#1f5b45]">
            <button type="button" className="rounded-full bg-[#f8f3e8] px-3 py-2">
              Like {post.likes}
            </button>
            <button type="button" className="rounded-full bg-[#f8f3e8] px-3 py-2">
              Reply {post.replies}
            </button>
            <button type="button" className="rounded-full bg-[#f8f3e8] px-3 py-2">
              Share
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function ProgressScreen({ compact = true }: { compact?: boolean }) {
  return (
    <section className="rounded-[34px] bg-[#164437] p-5 text-white shadow-[0_24px_70px_rgba(18,59,49,0.2)]">
      <SectionHeader eyebrow="Progress" title="Your trail dashboard" inverse />
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Completed" value="8" helper="total hikes" />
        <StatCard label="Distance" value="96 km" helper="tracked routes" />
        <StatCard label="Elevation" value="5,420 m" helper="gained" />
        <StatCard label="Badges" value="7" helper="earned" />
      </div>
      <ProgressChart />
      <div className={`mt-5 grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
        <div className="rounded-[26px] bg-[#f6c76c] p-4 text-[#123b31]">
          <p className="text-xs font-black uppercase tracking-[0.14em]">Current goal</p>
          <h3 className="mt-2 text-xl font-black">Complete 12 hikes this year</h3>
          <p className="mt-1 text-sm font-bold">4 more summits to unlock Lakbay Legend.</p>
        </div>
        <div className="rounded-[26px] bg-white p-4 text-[#123b31]">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[#c1774f]">
            Upcoming
          </p>
          <h3 className="mt-2 text-lg font-black">Mt. Ulap Eco Trail</h3>
          <p className="text-sm font-bold text-[#657365]">May 3 with Cordillera Trails</p>
        </div>
      </div>
      <div className="mt-5">
        <SectionHeader title="Achievement badges" />
        <div className="flex gap-3 overflow-x-auto pb-1">
          {badges.map((badge) => (
            <BadgeCard key={badge.title} badge={badge} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProgressSummary() {
  return (
    <section className="rounded-[34px] bg-[#164437] p-5 text-white shadow-[0_24px_70px_rgba(18,59,49,0.2)]">
      <SectionHeader eyebrow="Progress" title="Summit summary" inverse />
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Hikes" value="8" helper="done" />
        <StatCard label="Badges" value="7" helper="earned" />
      </div>
      <ProgressChart />
    </section>
  );
}

function ProgressChart() {
  const progress = [
    { month: "Feb", value: "42%" },
    { month: "Mar", value: "68%" },
    { month: "Apr", value: "82%" },
  ];

  return (
    <div className="mt-5 rounded-[28px] bg-white p-4 text-[#123b31] ring-1 ring-white/60">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[#c1774f]">
            Monthly progress
          </p>
          <h3 className="mt-1 text-lg font-black">Summit streak</h3>
        </div>
        <span className="rounded-full bg-[#d8e3b1] px-3 py-1 text-xs font-black">+18%</span>
      </div>
      <div className="mt-5 space-y-3">
        {progress.map((item) => (
          <div key={item.month} className="grid grid-cols-[36px_1fr_42px] items-center gap-3">
            <span className="text-sm font-black">{item.month}</span>
            <span className="h-3 overflow-hidden rounded-full bg-[#edf1e5]">
              <span
                className="block h-full rounded-full bg-[#1f5b45]"
                style={{ width: item.value }}
              />
            </span>
            <span className="text-right text-sm font-black">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AuthForm({
  onAuth,
}: {
  onAuth: (email: string, password: string, mode: "sign-in" | "sign-up") => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form
      className="space-y-3 rounded-[30px] bg-white p-4 shadow-[0_18px_45px_rgba(35,54,43,0.1)] ring-1 ring-[#ebe1ce]"
      onSubmit={(event) => {
        event.preventDefault();
        onAuth(email, password, "sign-in");
      }}
    >
      <p className="text-xs font-black uppercase tracking-[0.14em] text-[#c1774f]">
        Account
      </p>
      <input
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        type="email"
        required
        className="h-12 w-full rounded-2xl bg-[#f8f3e8] px-4 text-sm font-bold text-[#123b31] outline-none"
        placeholder="Email"
      />
      <input
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        type="password"
        required
        minLength={6}
        className="h-12 w-full rounded-2xl bg-[#f8f3e8] px-4 text-sm font-bold text-[#123b31] outline-none"
        placeholder="Password"
      />
      <div className="grid grid-cols-2 gap-3">
        <button
          type="submit"
          className="h-12 rounded-[22px] bg-[#1f5b45] text-sm font-black text-white"
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => onAuth(email, password, "sign-up")}
          className="h-12 rounded-[22px] bg-[#f6c76c] text-sm font-black text-[#123b31]"
        >
          Sign up
        </button>
      </div>
    </form>
  );
}

function ProfileScreen({
  user,
  onAuth,
  onSignOut,
  onOrganizerOpen,
}: {
  user: User | null;
  onAuth: (email: string, password: string, mode: "sign-in" | "sign-up") => void;
  onSignOut: () => void;
  onOrganizerOpen: () => void;
}) {
  return (
    <section className="space-y-5">
      <div className="rounded-[34px] bg-[#123b31] p-5 text-white shadow-[0_24px_70px_rgba(18,59,49,0.2)]">
        <div className="flex items-center gap-4">
          <div className="grid size-16 place-items-center rounded-3xl bg-[#f6c76c] text-xl font-black text-[#123b31]">
            M
          </div>
          <div>
            <p className="text-sm font-bold text-[#d8e3b1]">Hiker profile</p>
            <h2 className="text-2xl font-black">{user ? "Signed in" : "Welcome hiker"}</h2>
            <p className="text-sm font-semibold text-[#edf5df]">
              {user?.email ?? "Sign in to join hikes and save progress"}
            </p>
          </div>
        </div>
      </div>
      {user ? (
        <button
          type="button"
          onClick={onSignOut}
          className="h-12 w-full rounded-[22px] bg-white text-sm font-black text-[#1f5b45] shadow-[0_14px_30px_rgba(35,54,43,0.1)] ring-1 ring-[#ebe1ce]"
        >
          Sign out
        </button>
      ) : (
        <AuthForm onAuth={onAuth} />
      )}
      <OrganizerCard data={organizer} />
      <button
        type="button"
        onClick={onOrganizerOpen}
        className="h-14 w-full rounded-[24px] bg-[#1f5b45] text-base font-black text-white shadow-[0_14px_30px_rgba(31,91,69,0.22)]"
      >
        Open organizer dashboard
      </button>
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Reviews" value="14" helper="shared" />
        <StatCard label="Saved" value="9" helper="future hikes" />
      </div>
    </section>
  );
}

function OrganizerPreview({ onOpen }: { onOpen: () => void }) {
  return (
    <section className="rounded-[34px] bg-white p-5 shadow-[0_22px_70px_rgba(35,54,43,0.1)] ring-1 ring-[#ebe1ce]">
      <p className="text-xs font-black uppercase tracking-[0.14em] text-[#c1774f]">
        Organizer
      </p>
      <h2 className="mt-2 text-xl font-black text-[#123b31]">Manage hikes with trust</h2>
      <p className="mt-2 text-sm font-semibold leading-6 text-[#657365]">
        Preview participant approvals, reviews, and verification status.
      </p>
      <button
        type="button"
        onClick={onOpen}
        className="mt-4 h-12 w-full rounded-[22px] bg-[#1f5b45] text-sm font-black text-white"
      >
        Open dashboard
      </button>
    </section>
  );
}

function OrganizerDashboard({
  onClose,
  onCreateHike,
}: {
  onClose: () => void;
  onCreateHike: (form: CreateHikeFormData) => void;
}) {
  return (
    <section className="rounded-[34px] bg-white p-5 shadow-[0_22px_70px_rgba(35,54,43,0.1)] ring-1 ring-[#ebe1ce]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[#c1774f]">
            Organizer preview
          </p>
          <h2 className="mt-1 text-2xl font-black text-[#123b31]">Manage hikes with trust</h2>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-[22px] bg-[#f8f3e8] px-5 text-sm font-black text-[#1f5b45]"
          >
            Close
          </button>
        </div>
      </div>

      <HikeCreateForm onCreateHike={onCreateHike} />

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <StatCard label="Revenue" value="P48k" helper="this month" />
        <StatCard label="Participants" value="84" helper="confirmed" />
        <StatCard label="Pending" value="12" helper="to approve" />
        <StatCard label="Rating" value="4.9" helper="verified reviews" />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[1fr_0.9fr]">
        <div className="rounded-[28px] bg-[#f8f3e8] p-4">
          <SectionHeader title="Upcoming organized hikes" />
          <div className="space-y-3">
            {hikes.slice(0, 3).map((hike) => (
              <div key={`${hike.name}-org`} className="flex items-center gap-3">
                <div className={`size-12 shrink-0 rounded-2xl bg-gradient-to-br ${hike.palette}`} />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-black">{hike.name}</h3>
                  <p className="truncate text-xs font-bold text-[#657365]">
                    {hike.date} - {hike.slots} slots open
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-[#1f5b45]">
                  Live
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[28px] bg-[#123b31] p-4 text-white">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[#f6c76c]">
              Verification
            </p>
            <h3 className="mt-2 text-xl font-black">Documents verified</h3>
            <p className="mt-1 text-sm font-semibold text-[#edf5df]">
              ID, guide permits, and payout profile are ready.
            </p>
          </div>
          <div className="rounded-[28px] bg-[#f8f3e8] p-4">
            <SectionHeader title="Recent reviews" />
            <div className="space-y-2">
              {reviews.map((review) => (
                <p
                  key={review}
                  className="rounded-2xl bg-white p-3 text-sm font-bold text-[#516354]"
                >
                  {review}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HikeCreateForm({
  onCreateHike,
}: {
  onCreateHike: (form: CreateHikeFormData) => void;
}) {
  const [form, setForm] = useState<CreateHikeFormData>({
    organizationName: "Lakbay Bundok PH",
    title: "Mt. Batulao Dayhike",
    description: "Budget-friendly beginner hike with guides and van coordination.",
    locationName: "Nasugbu",
    province: "Batangas",
    difficulty: "easy",
    price: "1299",
    dateStart: "",
    duration: "1 day",
    slots: "8",
    distanceKm: "12",
  });

  function updateField<Key extends keyof CreateHikeFormData>(
    key: Key,
    value: CreateHikeFormData[Key]
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <form
      className="mt-5 rounded-[28px] bg-[#f8f3e8] p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onCreateHike(form);
      }}
    >
      <SectionHeader title="Create real hike" />
      <div className="grid gap-3 sm:grid-cols-2">
        <FormInput
          label="Organizer"
          value={form.organizationName}
          onChange={(value) => updateField("organizationName", value)}
        />
        <FormInput
          label="Hike title"
          value={form.title}
          onChange={(value) => updateField("title", value)}
        />
        <FormInput
          label="Location"
          value={form.locationName}
          onChange={(value) => updateField("locationName", value)}
        />
        <FormInput
          label="Province"
          value={form.province}
          onChange={(value) => updateField("province", value)}
        />
        <label className="space-y-1 text-xs font-black uppercase tracking-[0.08em] text-[#8a7a59]">
          Difficulty
          <select
            value={form.difficulty}
            onChange={(event) =>
              updateField("difficulty", event.target.value as CreateHikeFormData["difficulty"])
            }
            className="h-12 w-full rounded-2xl bg-white px-4 text-sm font-bold normal-case tracking-normal text-[#123b31] outline-none"
          >
            <option value="easy">Easy</option>
            <option value="moderate">Moderate</option>
            <option value="hard">Hard</option>
          </select>
        </label>
        <FormInput
          label="Price PHP"
          value={form.price}
          type="number"
          onChange={(value) => updateField("price", value)}
        />
        <FormInput
          label="Date and time"
          value={form.dateStart}
          type="datetime-local"
          onChange={(value) => updateField("dateStart", value)}
        />
        <FormInput
          label="Duration"
          value={form.duration}
          onChange={(value) => updateField("duration", value)}
        />
        <FormInput
          label="Slots"
          value={form.slots}
          type="number"
          onChange={(value) => updateField("slots", value)}
        />
        <FormInput
          label="Distance km"
          value={form.distanceKm}
          type="number"
          onChange={(value) => updateField("distanceKm", value)}
        />
      </div>
      <textarea
        value={form.description}
        onChange={(event) => updateField("description", event.target.value)}
        className="mt-3 min-h-24 w-full resize-none rounded-2xl bg-white px-4 py-3 text-sm font-bold text-[#123b31] outline-none"
        placeholder="Description"
      />
      <button
        type="submit"
        className="mt-3 h-12 w-full rounded-[22px] bg-[#1f5b45] text-sm font-black text-white"
      >
        Publish hike
      </button>
    </form>
  );
}

function FormInput({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="space-y-1 text-xs font-black uppercase tracking-[0.08em] text-[#8a7a59]">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        required
        className="h-12 w-full rounded-2xl bg-white px-4 text-sm font-bold normal-case tracking-normal text-[#123b31] outline-none"
      />
    </label>
  );
}

function mapHikeRow(row: HikeRow, palette: string): Hike {
  return {
    id: row.id,
    isReal: true,
    name: row.title ?? "Untitled hike",
    location: [row.location_name, row.province].filter(Boolean).join(", "),
    date: formatHikeDate(row.date_start),
    duration: row.duration_text ?? "TBA",
    difficulty: formatDifficulty(row.difficulty),
    slots: row.slots_available ?? 0,
    price: formatPeso(row.price_cents ?? 0),
    organizer: "Verified organizer",
    rating: "New",
    distance: row.distance_km ? `${row.distance_km} km` : "TBA",
    palette,
  };
}

function formatDifficulty(value: string | null): Hike["difficulty"] {
  if (value === "moderate") {
    return "Moderate";
  }

  if (value === "hard") {
    return "Hard";
  }

  return "Easy";
}

function formatHikeDate(value: string | null): string {
  if (!value) {
    return "TBA";
  }

  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function formatPeso(priceCents: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(priceCents / 100);
}
