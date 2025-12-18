import { Card, Button, message } from "antd";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const axiosInstance = axios.create({ baseURL: "https://dummyjson.com" });

const Page2 = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    return <h3>No product details provided.</h3>;
  }

  const handleConfirm = async () => {
    try {
      const res = await axiosInstance.post("/products/add", state);
      message.success("Product Created Successfully!");

      const newProduct = { ...state, ...(res && res.data ? res.data : {}) };
      if (!newProduct.id) newProduct.id = `local-${Date.now()}`;

      console.debug("Page2: created product, navigating back with", newProduct);

      navigate("/", { state: { newProduct } });
    } catch {
      message.error("Failed to create product!");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Confirm Product Details</h2>

      <Card style={{ width: 400 }}>
        <p><strong>Title:</strong> {state.title}</p>
        <p><strong>Price:</strong> {state.price}</p>
        <p><strong>Category:</strong> {state.category}</p>

        <Button type="primary" onClick={handleConfirm} style={{ marginRight: 10 }}>
          Confirm
        </Button>

        <Button onClick={() => navigate(-1)}>Back</Button>
      </Card>
    </div>
  );
};

export default Page2;
