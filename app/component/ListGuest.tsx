/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import CopyIcon from "./CopyIcon";
import DeleteIcon from "./DeleteIcon";
import SearchIcon from "./SearchIcon";

interface Guest {
  _id: string;
  name: string;
  slug: string;
}

interface Wishes {
  _id: string;
  name: string;
  content: string;
  hidden: boolean;
  time: string;
}

export default function ListGuest() {
  const [newSlug, setNewSlug] = useState("");
  const [newName, setNewName] = useState("");
  const [loadingUser, setLoadingUser] = useState(true);
  const [loading, setLoading] = useState(true);
  const [dataGuest, setDataGuest] = useState<Guest[]>([]);
  const [dataWishing, setDataWishing] = useState<Wishes[]>([]);

  useEffect(() => {
    setLoadingUser(true);
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/all-guest`)
      .then((response) => response.json())
      .then((data) => {
        setDataGuest(data);
        setLoadingUser(false);
      })
      .catch((error) => {
        console.error("Fetch error:", error);
        setLoadingUser(false);
      });
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/all-wishes`)
      .then((response) => response.json())
      .then((data) => {
        setDataWishing(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Fetch error:", error);
        setLoading(false);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newPost = {
      slug: newSlug,
      name: newName,
    };

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/users`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(newPost),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();

        if (response.status === 409) {
          alert("Slug đã tồn tại");
        } else {
          alert(errorData.message || "Có lỗi xảy ra");
        }
        return; // dừng lại, không chạy tiếp
      }
      const createdUser = await response.json(); // user vừa được tạo
      alert("Tạo thành công!");

      // Cập nhật luôn danh sách
      setDataGuest((prev) => [...prev, createdUser]);

      setNewSlug("");
      setNewName("");
    } catch (error) {
      console.error("Lỗi khi gửi dữ liệu:", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/users/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const err = await response.json();
        alert(err.message || "Xóa thất bại");
        return;
      }

      alert("Xóa thành công!");
      // cập nhật lại danh sách (fetch lại hoặc filter local)
      setDataGuest((prev) => prev.filter((g) => g._id !== id));
    } catch (error) {
      console.error("Lỗi khi xóa:", error);
    }
  };

  const handleDeleteWishes = async (id: string) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/wishes/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const err = await response.json();
        alert(err.message || "Xóa thất bại");
        return;
      }

      alert("Xóa thành công!");
      setDataWishing((prev) => prev.filter((g) => g._id !== id));
    } catch (error) {
      console.error("Lỗi khi xóa:", error);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(
        `https://don-huyen.vercel.app/${text}`
      );
      alert("Đã copy vào clipboard!");
    } catch (error) {
      console.error("Lỗi khi copy:", error);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/wishes/${id}/toggle-hidden`,
        {
          method: "PATCH",
        }
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Toggle thất bại");
      }

      const result = await response.json();
      console.log("✅ Toggled:", result);

      // Cập nhật lại state để hiển thị mới
      setDataWishing((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, hidden: result.data.hidden } : item
        )
      );

      alert(
        result.data.hidden ? "🕶️ Đã ẩn lời chúc!" : "👀 Đã hiển thị lời chúc!"
      );
    } catch (error) {
      console.error("❌ Lỗi khi toggle:", error);
      alert("Lỗi khi đổi trạng thái hidden!");
    }
  };

  return (
    <div className="">
      <div className="">
        <h2 className="text-lg bg-blue-900 text-white p-2 font-semibold">
          Quản lý khách mời
        </h2>
        <form
          onSubmit={handleSubmit}
          className="p-2 border-2 m-3 bg-white rounded-md"
        >
          <input
            type="text"
            value={newSlug}
            placeholder="Slug"
            onChange={(e) => setNewSlug(e.target.value)}
            className="border w-full p-1 text-blue-900 my-4"
          />
          <input
            type="text"
            value={newName}
            placeholder="Guest name"
            onChange={(e) => setNewName(e.target.value)}
            className="border w-full p-1 text-blue-900 mb-4"
          />
          <button
            type="submit"
            className="bg-blue-900 text-white rounded-md w-full border p-2 mb-2"
          >
            Add
          </button>
        </form>
      </div>

      <div className="p-3">
        <h2 className="text-lg text-blue-900 font-semibold mb-2">
          Danh sách khách mời
        </h2>
        {/* searching */}
        <div className="flex w-full gap-2">
          <input
            type="text"
            id="simple-search"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5"
            placeholder="Search guest name..."
            required
          />
          <button
            type="submit"
            className="py-2.5 px-5 text-white bg-blue-700 rounded-lg hover:bg-blue-800"
          >
            <SearchIcon />
            <span className="sr-only">Search</span>
          </button>
        </div>
        {/* get all guests */}
        <div className="text-blue-900 mt-3 max-h-[330px] overflow-y-scroll ">
          {loadingUser ? (
            <div>loading...</div>
          ) : (
            <div className="relative overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3">
                      Name
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Slug
                    </th>
                    <th scope="col" className="px-6 py-3 text-center">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dataGuest.map((item) => (
                    <tr
                      className="bg-white border-b border-gray-200"
                      key={item.slug}
                    >
                      <td className="px-6 py-3">{item.name}</td>
                      <td className="px-6 py-3">{item.slug}</td>
                      <td className="flex gap-2 justify-items-center">
                        <button
                          onClick={() => handleCopy(item.slug)}
                          className="w-full py-3 bg-gray-400 rounded-md"
                        >
                          <CopyIcon />
                        </button>
                        <button
                          onClick={() => handleDelete(item._id)}
                          className="w-full py-3 bg-red-600 rounded-md"
                        >
                          <DeleteIcon />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="p-3">
        <h2 className="text-lg text-blue-900 font-semibold mb-2">
          Danh sách lời chúc
        </h2>
        {/* get all guests */}
        <div className="text-blue-900 mt-3 max-h-[330px] overflow-y-scroll ">
          {loading ? (
            <div>loading...</div>
          ) : (
            <div className="relative overflow-x-auto">
              <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3">
                      Name
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Content
                    </th>
                    <th scope="col" className="px-6 py-3 text-center">
                      Hidden
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dataWishing.map((item) => (
                    <tr
                      className="bg-white border-b border-gray-200"
                      key={item._id}
                    >
                      <td className="px-6 py-3">{item.name}</td>
                      <td className="px-6 py-3">{item.content}</td>
                      <td className="flex gap-2 justify-items-center w-full">
                        <button
                          onClick={() => handleDeleteWishes(item._id)}
                          className="w-full py-3 bg-red-600 rounded-md"
                        >
                          <DeleteIcon />
                        </button>
                        {item.hidden ? (
                          <button
                            onClick={() => handleToggle(item._id)}
                            className="w-full py-3 bg-blue-600 rounded-md text-white"
                          >
                            Hiện
                          </button>
                        ) : (
                          <button
                            onClick={() => handleToggle(item._id)}
                            className="w-full py-3 bg-gray-400 rounded-md text-white"
                          >
                            Ẩn
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
