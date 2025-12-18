import React, { useEffect, useState } from "react";
import { DatePicker, Input, Select, Button, Modal, Form } from "antd";
import dayjs from "dayjs";
import axios from "axios";

const axiosInstance = axios.create({ baseURL: "https://dummyjson.com" });
import ProductTable from "../components/ProductTable";
import { useNavigate, useLocation } from "react-router-dom";

const Page1 = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const location = useLocation();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const defaultStart = dayjs().subtract(7, "day");
  const defaultEnd = dayjs();

  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);

  const fetchProducts = async () => {
    try {
      let res;

      if (filter) {
        res = await axiosInstance.get(`/products/category/${filter}`);
      } else if (search) {
        res = await axiosInstance.get(`/products/search?q=${search}`);
      } else {
        res = await axiosInstance.get("/products");
      }

      const fetched = res.data.products || [];

      const result = filter && search ? fetched.filter((p) => p.title?.toLowerCase().includes(search.toLowerCase())) : fetched;

      setProducts(result);

      return result;
    } catch (err) {
      console.error("Failed to fetch products", err);
      setProducts([]);
      return [];
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (location?.state?.newProduct) {
      (async () => {
        console.debug("Page1: received navigation state", location.state);

        const incoming = { ...location.state.newProduct };

        if (!incoming.id) incoming.id = `local-${Date.now()}`;

        const latest = await fetchProducts();

        if (!latest.some((p) => p && p.id === incoming.id)) {
          setProducts([incoming, ...latest]);
          console.debug("Page1: inserted incoming product", incoming);
        } else {
          setProducts(latest);
          console.debug("Page1: incoming product already present", incoming.id);
        }

        const { pathname, search, hash } = window.location;
        window.history.replaceState({}, document.title, pathname + (search || "") + (hash || ""));
      })();
    }
  }, [location]);

  const handleModalSubmit = () => {
    form.validateFields().then((values) => {
      setIsModalOpen(false);
      form.resetFields();

      navigate("/confirm", { state: values });
    });
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Product Filters</h2>

      <div style={{ display: "flex", gap: 15, marginBottom: 20 }}>
        <DatePicker
          value={startDate}
          onChange={(date) => setStartDate(date)}
          disabledDate={(d) => d > endDate}
        />

        <DatePicker
          value={endDate}
          onChange={(date) => setEndDate(date)}
          disabledDate={(d) => d < startDate}
        />

        <Input
          placeholder="Search product..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 200 }}
        />

        <Select
          placeholder="Filter by category"
          style={{ width: 200 }}
          onChange={setFilter}
          allowClear
          options={[
            { label: "Smartphones", value: "smartphones" },
            { label: "Laptops", value: "laptops" },
            { label: "Fragrances", value: "fragrances" },
          ]}
        />

        <Button type="primary" onClick={fetchProducts}>
          Apply Filters
        </Button>

        <Button type="dashed" onClick={() => setIsModalOpen(true)}>
          Add New Product
        </Button>
      </div>

      {/* Product Table */}
      <ProductTable products={products} />

      {/* Modal Form */}
      <Modal
        title="Enter Product Details"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleModalSubmit}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="Product Title" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="price" label="Price" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>

          <Form.Item name="category" label="Category" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Page1;
