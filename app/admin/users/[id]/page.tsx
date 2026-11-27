import AdminUserPage from "@/components/admin/AdminUserPage";

export const metadata = { title: "User | Quest MC" };

export default function Page({ params }: { params: { id: string } }) { return <AdminUserPage id={params.id} />; }
