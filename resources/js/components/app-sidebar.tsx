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
import { type NavGroup, type SharedData } from '@/types';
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
                roles: ['dokter', 'admin'],
            },
            {
                title: 'Antrian Dokter',
                url: '/antrian-dokter',
                icon: ClipboardList,
                roles: ['dokter', 'admin'],
            },
            {
                title: 'Resep Obat',
                url: '/resep-obat',
                icon: FileText,
                roles: ['dokter', 'admin'],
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
                roles: ['apoteker', 'admin'],
            },
            {
                title: 'Katalog Obat',
                url: '/obat',
                icon: Boxes,
                roles: ['apoteker', 'admin'],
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
                roles: ['dokter', 'admin'],
            },
            {
                title: 'Pasien Tindakan',
                url: '/pasien-tindakan',
                icon: Stethoscope,
                roles: ['dokter', 'admin'],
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
                roles: ['resepsionis', 'admin'],
            },
            {
                title: 'Jadwal Shift',
                url: '/pegawai-ruangan',
                icon: CalendarCheck,
                roles: ['resepsionis', 'admin'],
            },
            {
                title: 'Pendaftaran Rawat Inap',
                url: '/rawat-inap',
                icon: UserPlus,
                roles: ['resepsionis', 'admin'],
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
                roles: ['admin'],
            },
            {
                title: 'Data Dokter',
                url: '/dokter',
                icon: UserCheck,
                roles: ['admin'],
            },
            {
                title: 'Spesialisasi',
                url: '/spesialisasi',
                icon: Award,
                roles: ['admin'],
            },
            {
                title: 'Data Pegawai',
                url: '/pegawai',
                icon: Briefcase,
                roles: ['admin'],
            },
        ],
    },
];

export function AppSidebar() {
    const page = usePage<SharedData>();
    const userRole = page.props.auth.user?.role?.toLowerCase() ?? '';

    const isAllowed = (roles?: string[]): boolean => {
        if (!roles || roles.length === 0) return true;
        return roles.some((r) => r.toLowerCase() === userRole);
    };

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
                {navGroups.map((group) => {
                    const allowedItems = group.items.filter((item) => isAllowed(item.roles));
                    if (allowedItems.length === 0) return null;
                    return (
                        <SidebarGroup key={group.title} className="px-2 py-1">
                            <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                {group.title}
                            </SidebarGroupLabel>
                            <SidebarMenu>
                                {allowedItems.map((item) => {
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
                                                        ? 'bg-primary/20 text-primary border-l-2 border-primary font-medium'
                                                        : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60'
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
                    );
                })}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
