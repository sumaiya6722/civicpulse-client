
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../../../lib/api";
import Image from "next/image";
import dynamic from "next/dynamic";
// import LocationMap from '@/components/LocationMap';


const LocationPicker = dynamic(
  () => import("../../../components/LocationPicker"),
  {
    ssr: false,
    loading: () => (
      <p className="text-sm text-gray-500">
        Loading map...
      </p>
    ),
  }
);


const LocationMap = dynamic(() => import("../../../components/LocationMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-87.5 items-center justify-center rounded-xl bg-gray-100">
        Loading map...
      </div>
    ),
  }
);

const categories = [
  { value: "road", label: "Road Damage" },
  { value: "streetlight", label: "Streetlight" },
  { value: "drainage", label: "Drainage" },
  { value: "waste", label: "Waste Management" },
  { value: "water_supply", label: "Water Supply" },
  { value: "public_property", label: "Public Property" },
  { value: "other", label: "Other" },
];

export default function NewIssuePage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    address: "",
    latitude: "",
    longitude: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const previewUrlRef = useRef(null);

  // Clean up the preview URL when the page is unmounted
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  // Handle ordinary form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle image selection and preview
  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      e.target.value = "";
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const imagePreview = URL.createObjectURL(selectedFile);

    previewUrlRef.current = imagePreview;

    setImage(selectedFile);
    setPreview(imagePreview);
    setError("");
  };

  // Convert GPS coordinates into a readable address
  const getAddressFromCoordinates = async (latitude, longitude) => {
    const params = new URLSearchParams({
      format: "jsonv2",
      lat: String(latitude),
      lon: String(longitude),
    });

    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?${params}`
    );

    if (!response.ok) {
      throw new Error("Unable to find the address for your location.");
    }

    const data = await response.json();

    if (!data.display_name) {
      throw new Error("No address could be found for these coordinates.");
    }

    return data.display_name;
  };

  // Detect current GPS location and automatically retrieve its address
  const handleGetLocation = () => {
    setError("");

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        // Save GPS coordinates first
        setFormData((previous) => ({
          ...previous,
          latitude: latitude.toString(),
          longitude: longitude.toString(),
        }));

        try {
          // Retrieve readable address using reverse geocoding
          const address = await getAddressFromCoordinates(
            latitude,
            longitude
          );

          setFormData((previous) => ({
            ...previous,
            address,
          }));
        } catch (error) {
          setError(
            `${error.message} Your GPS coordinates were saved. You can enter the address manually.`
          );
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        let message = "Unable to retrieve your location.";

        if (error.code === error.PERMISSION_DENIED) {
          message = "Location permission was denied. Please allow location access.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = "Your current location is unavailable.";
        } else if (error.code === error.TIMEOUT) {
          message = "Location request timed out. Please try again.";
        }

        setError(message);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };


  const handleMapLocationSelect = async ({ latitude, longitude }) => {
    setFormData((prev) => ({
      ...prev,
      latitude: String(latitude),
      longitude: String(longitude),
    }));

    setLocationLoading(true);
    setError("");

    try {
      const address = await getAddressFromCoordinates(
        latitude,
        longitude
      );

      setFormData((prev) => ({
        ...prev,
        address,
      }));
    } catch (error) {
      console.error("Issue location error:", error);

      setError(
        "Coordinates selected, but we couldn't find the address. Please enter it manually."
      );
    } finally {
      setLocationLoading(false);
    }
  };


  // Submit issue report
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.category ||
      !formData.address.trim() ||
      formData.latitude === "" ||
      formData.longitude === ""
    ) {
      setError("Please complete all required fields.");
      return;
    }

    const latitude = Number(formData.latitude);
    const longitude = Number(formData.longitude);

    if (
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90
    ) {
      setError("Please enter a valid latitude between -90 and 90.");
      return;
    }

    if (
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      setError("Please enter a valid longitude between -180 and 180.");
      return;
    }

    const submissionData = new FormData();

    submissionData.append("title", formData.title.trim());
    submissionData.append("description", formData.description.trim());
    submissionData.append("category", formData.category);

    submissionData.append(
      "location",
      JSON.stringify({
        address: formData.address.trim(),
        latitude,
        longitude,
      })
    );

    if (image) {
      submissionData.append("image", image);
    }

    try {
      setLoading(true);

      await apiFetch("/issues", {
        method: "POST",
        body: submissionData,
      });

      // Reset form after successful submission
      setFormData({
        title: "",
        description: "",
        category: "",
        address: "",
        latitude: "",
        longitude: "",
      });

      setImage(null);
      setPreview("");

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }

      router.push("/citizen/dashboard");

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (

    <div className="min-h-screen bg-slate-50 px-4 py-8 md:px-8 md:py-10">
      <div className="mx-auto max-w-6xl">

        {/* Page Header */}
        <div className="mb-7">
          <Link
            href="/citizen/dashboard"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-cyan-700"
          >
            <span>←</span>
            Back to Dashboard
          </Link>

          <div className="mt-6">
            <div className="mb-3 inline-flex rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-700">
              Citizen Services
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-800">
              Report an Issue
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Help improve your community by reporting an infrastructure problem.
            </p>
          </div>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-8"
        >

          {/* Basic Information */}
          <section className="space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-800">
                Issue Information
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Tell us about the infrastructure problem.
              </p>
            </div>

            {/* Issue Title */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Issue Title *
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Example: Large pothole on the main road"
                maxLength={150}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
              />
            </div>

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Description *
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the problem in detail..."
                rows={5}
                maxLength={2000}
                required
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
              />
              <p className="mt-1 text-right text-xs text-slate-400">
                Maximum 2000 characters
              </p>
            </div>

            {/* Category */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Issue Category *
              </label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
              >
                <option value="">Select a category</option>

                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Image Upload */}
          <section className="space-y-4 border-t border-slate-100 pt-7">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Issue Photograph
                <span className="ml-2 text-xs font-normal text-slate-400">
                  Optional
                </span>
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Upload a photograph to help the maintenance team understand the issue.
              </p>
            </div>

            <div className="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-5 transition hover:border-cyan-300 hover:bg-cyan-50/30">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full cursor-pointer text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-cyan-100 file:px-4 file:py-2 file:font-semibold file:text-cyan-800 hover:file:bg-cyan-200"
              />

              <p className="mt-3 text-xs text-slate-400">
                Maximum image size: 5 MB.
              </p>
            </div>

            {preview && (
              <div className="relative mt-4 h-56 w-full overflow-hidden rounded-xl border border-slate-200">
                <Image
                  src={preview}
                  alt="Selected issue photograph"
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 768px"
                />
              </div>
            )}
          </section>

          {/* Location Information */}
          <section className="space-y-5 border-t border-slate-100 pt-7">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Issue Location
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Provide the address and GPS coordinates of the problem.
              </p>
            </div>

            {/* Main Map */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Select the issue location on the map
              </label>

              <p className="mb-3 text-sm text-slate-500">
                Click anywhere on the map to select where the problem is located.
              </p>

              <div className="overflow-hidden rounded-xl border border-slate-200">
                <LocationMap
                  latitude={formData.latitude}
                  longitude={formData.longitude}
                  onLocationSelect={handleMapLocationSelect}
                />
              </div>
            </div>

            {/* Current Location Button */}
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={locationLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-cyan-50 px-4 py-3 text-sm font-semibold text-cyan-800 transition hover:bg-cyan-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {locationLoading
                ? "Detecting Location and Address..."
                : "Use My Current Location"}
            </button>

            {/* Location Picker */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <LocationPicker
                latitude={formData.latitude}
                longitude={formData.longitude}
                onLocationSelect={handleMapLocationSelect}
              />
            </div>

            {/* Address */}
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Address *
                </label>

                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter the issue address"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                />
              </div>

              {/* Coordinates */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Latitude *
                  </label>

                  <input
                    type="number"
                    name="latitude"
                    value={formData.latitude}
                    onChange={handleChange}
                    placeholder="Example: 23.8103"
                    step="any"
                    min="-90"
                    max="90"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Longitude *
                  </label>

                  <input
                    type="number"
                    name="longitude"
                    value={formData.longitude}
                    onChange={handleChange}
                    placeholder="Example: 90.4125"
                    step="any"
                    min="-180"
                    max="180"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <span className="font-bold">!</span>
              <p>{error}</p>
            </div>
          )}

          {/* Submit */}
          <div className="border-t border-slate-100 pt-6">
            <button
              type="submit"
              disabled={loading || locationLoading}
              className="w-full rounded-xl bg-cyan-500 px-6 py-3.5 font-semibold text-slate-900 shadow-sm transition-all hover:bg-cyan-400 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Submitting Report..." : "Submit Issue Report"}
            </button>

            <p className="mt-3 text-center text-xs text-slate-400">
              Please review your issue details and location before submitting.
            </p>
          </div>
        </form>
      </div>
    </div>

  );
}
