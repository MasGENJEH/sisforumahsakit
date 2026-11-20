import { NavFooter } from '@/components/nav-footer';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { type NavGroup } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    Activity,
    Award,
    BedDouble,
    Boxes,
    Briefcase,
    CalendarCheck,
    ClipboardList,
    FileText,
    HeartPulse,
    LayoutDashboard,
    Monitor,
    Pill,
    Stethoscope,
    Tv,
    UserCheck,
    UserPlus,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

const navGroups: NavGroup[] = [
    {
        title: 'Utama',
        items: [
            {
                title: 'Dashboard',
                url: '/dashboard',
                icon: LayoutDashboard,
            },
        ],
    },
    {
        title: 'Rawat Jalan',
        items: [
            {
                title: 'Panggil Pasien',
                url: '/dashboard-dokter',
                icon: Stethoscope,
            },
            {
                title: 'Antrian Dokter',
                url: '/antrian-dokter',
                icon: ClipboardList,
            },
            {
                title: 'Resep Obat',
                url: '/resep-obat',
                icon: FileText,
            },
        ],
    },
    {
        title: 'Apotek & Farmasi',
        items: [
            {
                title: 'Antrian Apotek',
                url: '/antrian-apotek',
                icon: Pill,
            },
            {
                title: 'Katalog Obat',
                url: '/obat',
                icon: Boxes,
            },
        ],
    },
    {
        title: 'Tindakan Medis',
        items: [
            {
                title: 'Ruang Tindakan',
                url: '/ruang-tindakan',
                icon: Activity,
            },
            {
                title: 'Pasien Tindakan',
                url: '/pasien-tindakan',
                icon: Stethoscope,
            },
        ],
    },
    {
        title: 'Rawat Inap',
        items: [
            {
                title: 'Ruang Rawat Inap',
                url: '/ruang-rawat-inap',
                icon: BedDouble,
            },
            {
                title: 'Jadwal Shift',
                url: '/pegawai-ruangan',
                icon: CalendarCheck,
            },
            {
                title: 'Pendaftaran Rawat Inap',
                url: '/rawat-inap',
                icon: UserPlus,
            },
        ],
    },
    {
        title: 'Layar Display',
        items: [
            {
                title: 'Display Poli',
                url: '/display/poli',
                icon: Monitor,
            },
            {
                title: 'Display Apotek',
                url: '/display/apotek',
                icon: Tv,
            },
        ],
    },
    {
        title: 'Master Data',
        items: [
            {
                title: 'Data Pasien',
                url: '/pasien',
                icon: Users,
            },
            {
                title: 'Data Dokter',
                url: '/dokter',
                icon: UserCheck,
            },
            {
                title: 'Spesialisasi',
                url: '/spesialisasi',
                icon: Award,
            },
            {
                title: 'Data Pegawai',
                url: '/pegawai',
                icon: Briefcase,
            },
        ],
    },
];

export function AppSidebar() {
    const page = usePage();

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {navGroups.map((group) => (
                    <SidebarGroup key={group.title} className="px-2 py-1">
                        <SidebarGroupLabel className="text-xs font-semibold text-slate-500 dark:text-muted-foreground uppercase tracking-wider">
                            {group.title}
                        </SidebarGroupLabel>
                        <SidebarMenu>
                            {group.items.map((item) => {
                                const isActive =
                                    item.url === '/dashboard'
                                        ? page.url === '/dashboard'
                                        : page.url.startsWith(item.url);
                                return (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={isActive}
                                            tooltip={item.title}
                                            className={
                                                isActive
                                                    ? 'bg-teal-50 text-teal-800 dark:bg-[#00818A]/25 dark:text-[#DBEDF3] dark:border-l-2 dark:border-[#00818A] font-medium'
                                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-muted-foreground dark:hover:text-[#DBEDF3] dark:hover:bg-sidebar-accent/60'
                                            }
                                        >
                                            <Link href={item.url} prefetch>
                                                {item.icon && <item.icon className="h-4 w-4" />}
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
