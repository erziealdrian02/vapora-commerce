import CatalogTablePage from '@/Components/CatalogTablePage';

export default function Categories() {
    return <CatalogTablePage table="categories" fk="category_id" title="Kategori" noun="kategori" header="Kategori Produk" namePlaceholder="Contoh: RTA" tree />;
}
