import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
    ArrowRight,
    LoaderCircle
} from "lucide-react";

import ContinueWatchingCard from "./ContinueWatchingCard";

import {
    getContinueWatchingAPI
} from "../services/historyApi";

export default function ContinueWatching({
    refreshKey = 0
}) {

    const [videos, setVideos] = useState([]);

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        let active = true;

        const fetchVideos = async () => {

            try {

                setLoading(true);

                const response =
                    await getContinueWatchingAPI();

                if (active) {
                    setVideos(response.data);
                }

            } catch (error) {

                console.error(
                    "Unable to fetch videos:",
                    error
                );

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchVideos();

        return () => {
            active = false;
        };

    }, [refreshKey]);


    if (loading) {
        return (
            <div className="py-10 flex justify-center">

                <LoaderCircle
                    size={26}
                    className="animate-spin text-red-500"
                />

            </div>
        );
    }


    if (!videos.length) return null;


    return (
        <section className="mt-10">

            <div className="flex items-center
                            justify-between gap-3 mb-5">

                <h2 className="text-xl md:text-2xl
                               font-bold">

                    Continue Watching

                </h2>

                <Link
                    to="/history"
                    className="flex items-center
                               gap-1 text-sm
                               text-red-500 shrink-0"
                >

                    View All

                    <ArrowRight size={16} />

                </Link>

            </div>

            <div className="grid grid-cols-1
                            sm:grid-cols-2
                            xl:grid-cols-3
                            2xl:grid-cols-4
                            gap-4">

                {videos.map(video => (

                    <ContinueWatchingCard

                        key={video._id}

                        video={video}

                    />

                ))}

            </div>

        </section>
    );
}