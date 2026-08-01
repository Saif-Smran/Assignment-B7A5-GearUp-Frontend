import GearCard, { type GearCardProps } from "./gear-card";

type GearReview = {
  rating: number;
  comment: string;
};

type GearItem = Omit<GearCardProps, "reviewsCount" | "image"> & {
  images: string[];
  providerId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  reviews: GearReview[];
};

type GearApiResponse = {
  success: boolean;
  status: number;
  message: string;
  data: GearItem[];
};


async function getGearData(): Promise<GearApiResponse> {
  const backendUrl = process.env.BACKEND_URL?.trim();

  if (!backendUrl) {
    return {
      success: false,
      status: 500,
      message: "Backend URL not found",
      data: [],
    };
  }

  try {
    const response = await fetch(new URL("/api/gear", backendUrl), {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: "Failed to fetch gear data",
        data: [],
      };
    }

    const payload = (await response.json()) as Partial<GearApiResponse>;

    if (!payload?.data?.length) {
      return {
        success: false,
        status: 404,
        message: "No gear data found",
        data: [],
      };
    }

    return {
      success: Boolean(payload.success),
      status: typeof payload.status === "number" ? payload.status : 200,
      message: payload.message ?? "Gear fetched successfully",
      data: payload.data as GearItem[],
    };
  } catch {
    return {
      success: false,
      status: 500,
      message: "An error occurred while fetching gear data",
      data: [],
    };
  }
}

export default async function GearGrid() {
  const gearResponse = await getGearData();
  const gearItems = gearResponse.data;

  // const availableCount = gearItems.filter(
  //   (item) => item.quantityAvail > 0,
  // ).length;
  // const totalReviews = gearItems.reduce(
  //   (count, item) => count + item.reviews.length,
  //   0,
  // );

  return (
    <section className="bg-background py-16">
      <div className="mx-auto max-w-7xl px-4">
        {/* <div className="mb-10 flex flex-col gap-4 rounded-3xl border border-border bg-card/80 p-6 shadow-sm backdrop-blur md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
              Sample output
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              Available gear from the API
            </h2>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              Rendering the backend payload directly, with a built-in fallback
              so the page still works when the API is unavailable.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div className="rounded-2xl bg-muted px-4 py-3">
              <p className="text-2xl font-bold text-foreground">
                {gearItems.length}
              </p>
              <p className="text-muted-foreground">Items</p>
            </div>
            <div className="rounded-2xl bg-muted px-4 py-3">
              <p className="text-2xl font-bold text-foreground">
                {availableCount}
              </p>
              <p className="text-muted-foreground">Available</p>
            </div>
            <div className="rounded-2xl bg-muted px-4 py-3">
              <p className="text-2xl font-bold text-foreground">
                {totalReviews}
              </p>
              <p className="text-muted-foreground">Reviews</p>
            </div>
          </div>
        </div> */}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {gearItems.map((gearItem) => (
            <GearCard
              key={gearItem.id}
              id={gearItem.id}
              image={gearItem.images[0]}
              category={gearItem.category}
              name={gearItem.name}
              brand={gearItem.brand}
              description={gearItem.description}
              pricePerDay={gearItem.pricePerDay}
              quantityTotal={gearItem.quantityTotal}
              quantityAvail={gearItem.quantityAvail}
              reviewsCount={gearItem.reviews.length}
            />
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <button className="rounded-full border-2 border-border px-8 py-3 font-medium text-foreground transition-colors hover:bg-muted">
            View More Gear
          </button>
        </div>
      </div>
    </section>
  );
}
