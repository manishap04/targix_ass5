import { Table } from "antd";

const ProductTable = ({ products }) => {
  const columns = [
    { title: "Title", dataIndex: "title" },
    { title: "Price", dataIndex: "price" },
    { title: "Category", dataIndex: "category" },
  ];

  return <Table columns={columns} dataSource={products} rowKey="id" />;
};

export default ProductTable;
