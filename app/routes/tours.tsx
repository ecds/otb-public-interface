import { faList, faMap, faTable } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import { useEffect, useMemo } from "react";
import { Link, useLoaderData, redirect, useNavigate } from "react-router";
import ClientOnly from "~/components/ClientOnly";
import ToursMap from "~/components/maps/ToursMap";
import Analytics from "~/components/shared/Analytics";
import TourCard from "~/components/shared/TourCard";
import TourSetIntro from "~/components/shared/TourSetIntro";
import { requestContext, tenantContext } from "~/context";
import { getTours, isSignedIn, unlessNotFound } from "~/data";
import { toursBounds } from "~/utils/bounds";
import type {
  ClientLoaderFunctionArgs,
  LoaderFunctionArgs,
  MetaFunction,
} from "react-router";
import type { TMapMarker, TTour, TTourSetPreview } from "~/types";

export const meta: MetaFunction = ({ matches }) => {
  const data = matches.find((m) => m.id === "routes/tours")?.loaderData as
    | { tour_set?: TTourSetPreview }
    | undefined;
  return [
    { title: data?.tour_set?.name ?? "Tours" },
    { name: "description", content: data?.tour_set?.description ?? "" },
  ];
};

export const loader = async ({ context }: LoaderFunctionArgs) => {
  const tenant = context.get(tenantContext);
  const request = context.get(requestContext);
  if (!tenant) {
    throw redirect(`${request.protocol}://${process?.env.HOST}`);
  }
  // The API answers 404 when there's nothing published yet.
  const {
    tour_set,
    tours = [],
  }: { tour_set?: TTourSetPreview; tours?: TTour[] } =
    (await unlessNotFound(getTours(tenant))) ?? {};
  return { tenant, tour_set, tours };
};

export async function clientLoader({ serverLoader }: ClientLoaderFunctionArgs) {
  const { tenant, tour_set, tours } = await serverLoader<typeof loader>();
  const signedIn = await isSignedIn();
  if (signedIn) {
    const mine = await unlessNotFound(getTours(tenant));
    if (mine) return { tours: mine.tours, tour_set: mine.tour_set };
  }
  return { tour_set, tours };
}

clientLoader.hydrate = true as const;

const Tours = () => {
  const { tour_set, tours } = useLoaderData<typeof loader>();

  const navigate = useNavigate();

  useEffect(() => {
    if (tours && tours.length === 1) navigate(`/${tours[0].slug}`);
  }, [tours, navigate]);

  const mappedTours = useMemo(
    () => (tours ?? []).filter((tour) => tour.bounds),
    [tours],
  );
  const bounds = useMemo(() => toursBounds(mappedTours), [mappedTours]);
  const markers: TMapMarker[] = useMemo(
    () =>
      mappedTours.map((tour) => ({
        id: tour.slug,
        title: tour.title,
        lat: tour.bounds.centerLat,
        lng: tour.bounds.centerLng,
        popup: (
          <>
            <TourCard tour={tour} className="hidden md:block" />
            <Link
              className="md:hidden text-lg text-blue-700 hover:text-blue-900 underline"
              to={`/${tour.slug}`}
            >
              {tour.title}
            </Link>
          </>
        ),
      })),
    [mappedTours],
  );

  if (!tour_set) return <></>;

  return (
    <div className="min-h-screen py-20 md:py-24 bg-gray-800/50">
      <header className={`bg-default-primary h-16 fixed top-0 w-screen z-50`}>
        <div className="flex items-center justify-between mx-auto px-4">
          {/* Desktop */}
          <div className="flex shrink-0 items-center">
            <Link className="" to="/" aria-label="All sites">
              <img
                className="h-16 w-auto p-2"
                src={tour_set.logo_url ?? "/images/otblogo.png"}
                alt=""
              />
            </Link>
            <h1 className="ml-2 md:ml-6 sm:block text-white text-lg font-medium">
              {tour_set.name}
            </h1>
          </div>
        </div>
      </header>

      <main id="main" className="w-full">
        <h2 className="sr-only">Tours</h2>
        <TabGroup>
          <TabList
            className={`flex gap-4 px-4 md:px-0 mb-4 md:mb-6 prose mx-auto`}
          >
            <Tab
              className={`flex flex-row gap-2 items-center text-sm py-1 md:py-0 md:text-lg cursor-pointer bg-white text-gray-800 rounded-md px-2 data-selected:bg-gray-800 data-selected:text-white opacity-80 data-selected:opacity-100 hover:bg-gray-500 hover:text-white`}
            >
              <FontAwesomeIcon icon={faList} className="md:hidden!" />
              <FontAwesomeIcon
                icon={faTable}
                className="hidden! md:block!"
              />{" "}
              List
            </Tab>
            <Tab
              className={`flex flex-row gap-2 items-center text-sm py-1 md:py-0 md:text-lg cursor-pointer bg-white text-gray-800 rounded-md px-2 data-selected:bg-gray-800 data-selected:text-white opacity-80 data-selected:opacity-100 hover:bg-gray-500 hover:text-white`}
            >
              <FontAwesomeIcon icon={faMap} /> Map
            </Tab>
          </TabList>
          <TabPanels className="px-4 md:px-16">
            {/* RESPONSIVE GRID WITH FIXED SIZE CARDS */}
            <TabPanel className={``}>
              <TourSetIntro intro={tour_set.description} />
              <div
                className={`prose grid gap-6 grid-cols-1 ${"sm:grid-cols-2"} ${tours.length >= 2 ? "md:grid-cols-2" : "md:grid-cols-1"} mx-auto content-center`}
              >
                {tours?.map((tour) => (
                  <TourCard tour={tour} key={tour.slug} />
                ))}
              </div>

              {/* Empty State */}
              {(!tours || tours.length === 0) && (
                <div className="mx-auto max-w-[65ch] rounded-md bg-white text-center py-12">
                  <div className="text-gray-700 text-lg">
                    No tours available at the moment.
                  </div>
                </div>
              )}
            </TabPanel>
            <TabPanel>
              {bounds && (
                <ClientOnly>
                  <ToursMap
                    markers={markers}
                    view={{ bounds }}
                    className="w-full h-[50vh] rounded-md"
                  />
                </ClientOnly>
              )}
            </TabPanel>
          </TabPanels>
        </TabGroup>
      </main>
      <Analytics id={tour_set.matomo_id} />
    </div>
  );
};

export default Tours;
