import CatalogTablePage from '@/Components/CatalogTablePage';

export default function Brands() {
    return (
        <CatalogTablePage
            table="brands"
            fk="brand_id"
            title="Merek"
            noun="merek"
            header="Merek Produk"
            namePlaceholder="Contoh: Voopoo"
            fields={[{ key: 'origin', label: 'Negara Asal', placeholder: 'Contoh: USA' }]}
        />
    );
}
