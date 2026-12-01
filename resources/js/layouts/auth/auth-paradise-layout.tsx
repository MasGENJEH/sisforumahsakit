interface AuthParadiseLayoutProps {
    children: React.ReactNode;
    title?: string;
    description?: string;
}

export default function AuthParadiseLayout({ children, title, description }: AuthParadiseLayoutProps) {
    return (
        <div className="flex min-h-screen">
            {/* Left Brand Panel */}
            <div className="relative hidden flex-1 items-center justify-center bg-gradient-to-br from-primary to-teal-500 p-16 lg:flex">
                <div className="flex flex-col items-center gap-12">
                    {/* Medical Logo */}
                    <div className="relative h-40 w-40">
                        {/* Pulse Animation */}
                        <div className="absolute inset-0 animate-pulse opacity-30" />
                        
                        {/* Shield */}
                        <div 
                            className="absolute left-0 top-0 h-44 w-40 bg-white shadow-2xl"
                            style={{
                                clipPath: 'polygon(50% 0%, 100% 20%, 100% 70%, 50% 100%, 0% 70%, 0% 20%)',
                                top: '-10px'
                            }}
                        />
                        
                        {/* Medical Cross - Vertical */}
                        <div className="absolute left-1/2 top-6 h-[90px] w-[30px] -translate-x-1/2 rounded bg-primary" />
                        
                        {/* Medical Cross - Horizontal */}
                        <div className="absolute left-1/2 top-14 h-[30px] w-[90px] -translate-x-1/2 rounded bg-primary" />
                    </div>

                    {/* Brand Content */}
                    <div className="max-w-2xl space-y-5 text-center">
                        <h1 className="text-5xl font-bold tracking-tight text-white lg:text-6xl">
                            PARADISE HOSPITAL
                        </h1>
                        <p className="text-xl text-teal-100">
                            Your Health, Our Priority
                        </p>
                        <p className="text-base text-teal-200">
                            Expert Care • Modern Facilities • Compassionate Service
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Form Panel */}
            <div className="flex flex-1 items-center justify-center p-10">
                <div className="w-full max-w-[560px]">
                    <div className="rounded-3xl bg-white p-10 shadow-xl shadow-primary/10 md:p-16">
                        {/* Mobile Logo - Only visible on small screens */}
                        <div className="mb-8 flex justify-center lg:hidden">
                            <div className="relative h-20 w-20">
                                <div 
                                    className="absolute left-0 top-0 h-24 w-20 bg-primary shadow-lg"
                                    style={{
                                        clipPath: 'polygon(50% 0%, 100% 20%, 100% 70%, 50% 100%, 0% 70%, 0% 20%)',
                                        top: '-5px'
                                    }}
                                />
                                <div className="absolute left-1/2 top-3 h-12 w-4 -translate-x-1/2 rounded-sm bg-white" />
                                <div className="absolute left-1/2 top-7 h-4 w-12 -translate-x-1/2 rounded-sm bg-white" />
                            </div>
                        </div>

                        <div className="mb-12 space-y-3 text-center lg:text-left">
                            <h2 className="text-4xl font-bold text-primary">{title || 'Welcome Back!'}</h2>
                            <p className="text-slate-600">{description || 'Sign in to access your healthcare dashboard'}</p>
                        </div>
                        
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
