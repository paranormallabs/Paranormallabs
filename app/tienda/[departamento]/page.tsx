import {DepartmentCatalog} from '@/components/store/department-catalog';
export function generateStaticParams(){return [{departamento:'paranormal'},{departamento:'ufologico'},{departamento:'holistico'}]}
export default async function DepartmentPage({params}:{params:Promise<{departamento:string}>}){const {departamento}=await params;return <DepartmentCatalog department={departamento}/>}
