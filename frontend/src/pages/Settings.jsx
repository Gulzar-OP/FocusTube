export default function Settings() {

    return (
        <div className="p-4 md:p-8">

            <h1 className="text-3xl font-bold">
                Settings
            </h1>

            <p className="text-neutral-400 mt-2">
                Manage your FocusTube preferences.
            </p>

            <div className="mt-6 bg-neutral-900
                            border border-neutral-800
                            rounded-xl p-5">

                <h2 className="font-semibold">
                    Application Information
                </h2>

                <div className="mt-4 space-y-3
                                text-sm text-neutral-400">

                    <p>Application: FocusTube</p>

                    <p>Version: 1.0.0</p>

                    <p>Video Provider: YouTube</p>

                    <p>Developer: Gulzar Hussain</p>

                </div>

            </div>

        </div>
    );
}