"use client";

// interface Location {
//   name: string;
//   country: string;
// }
export type WeatherDataType = {
  daily: {
    time: string[];
    weathercode: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weathercode: number[];
    apparent_temperature: number[];
    precipitation: number[];
    relativehumidity_2m: number[];
    windspeed_10m: number[];
  };
};
interface GeoCodingResult {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

interface GeoCodingResponse {
  results: GeoCodingResult[];
}
type UnitType = "metric" | "imperial";
export type ResultSuggestion = {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
};
interface GlobalContextType {
  isUnitOpen: boolean;
  setIsUnitOpen: React.Dispatch<React.SetStateAction<boolean>>;
  unitType: UnitType;
  setUnitType: React.Dispatch<React.SetStateAction<UnitType>>;
  selectedDayIndex: number;
  setSelectedDayIndex: React.Dispatch<React.SetStateAction<number>>;
  selectedDayDate: string;
  setSelectedDayDate: React.Dispatch<React.SetStateAction<string>>;
  isSelectDayOpen: boolean;
  setIsSelectDayOpen: React.Dispatch<React.SetStateAction<boolean>>;
  selectedWeatherCode: number | null;
  setSelectedWeatherCode: React.Dispatch<React.SetStateAction<number | null>>;
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  isOpenSuggest: boolean;
  setIsOpenSuggest: React.Dispatch<React.SetStateAction<boolean>>;
  isErrorFetch: string | null;
  setIsErrorFetch: React.Dispatch<React.SetStateAction<string | null>>;
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  isSearchProggress: boolean;
  setIsSearchProggress: React.Dispatch<React.SetStateAction<boolean>>;
  selectedLocation: { name: string; country: string };
  setSelectedLocation: React.Dispatch<
    React.SetStateAction<{ name: string; country: string }>
  >;
  weatherData: WeatherDataType | null;
  setWeatherData: React.Dispatch<React.SetStateAction<WeatherDataType | null>>;
  resultSuggestion: ResultSuggestion[];
  setResultSuggestion: React.Dispatch<React.SetStateAction<ResultSuggestion[]>>;
  retryFetch: () => void;
}

import { createContext, useState, useEffect, ReactNode } from "react";
export const GlobalContext = createContext<GlobalContextType | null>(null);
export default function GlobalContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [isUnitOpen, setIsUnitOpen] = useState(false);
  const [unitType, setUnitType] = useState<UnitType>("metric");
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [selectedDayDate, setSelectedDayDate] = useState("");
  const [isSelectDayOpen, setIsSelectDayOpen] = useState(false);
  const [selectedWeatherCode, setSelectedWeatherCode] = useState<number | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [resultSuggestion, setResultSuggestion] = useState<ResultSuggestion[]>(
    [],
  );
  const [isOpenSuggest, setIsOpenSuggest] = useState(false);
  const [isErrorFetch, setIsErrorFetch] = useState<string | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherDataType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearchProggress, setIsSearchProggress] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState({
    name: "",
    country: "",
  });
  useEffect(() => {
    initialFetchFirst();
  }, []);

  const initialFetchFirst = async () => {
    setIsLoading(true);
    const lang = navigator.language.split("-")[0];
    let defaultCity = "";
    if (lang.startsWith("id")) {
      defaultCity = "Jakarta";
    } else if (lang.startsWith("en")) {
      defaultCity = "London";
    } else {
      defaultCity = "Tokyo";
    }
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_GEOCODING_API}?name=${defaultCity}&count=5`,
      );
      if (!res.ok) {
        setIsErrorFetch("Something went wrong");
        return;
      }
      const data: GeoCodingResponse = await res.json();
      if (!data.results || data.results.length === 0) {
        setIsErrorFetch("City not found");
        return;
      }
      const { name, country, latitude, longitude } = data.results[0];
      setSelectedLocation({
        name,
        country: country ?? "Not registered",
      });
      searchFirstByLatLong(latitude, longitude);
    } catch (error) {
      setIsErrorFetch("Something went wrong");
    }
  };

  const searchFirstByLatLong = async (lat: number, long: number) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_WEATHER_API}?latitude=${lat}&longitude=${long}&hourly=temperature_2m,weathercode,apparent_temperature,relativehumidity_2m,windspeed_10m,precipitation&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`,
      );
      if (!res.ok) {
        setIsErrorFetch("Something went wrong");
        return;
      }
      const data: WeatherDataType = await res.json();
      setSelectedDayDate(data.daily.time[0]);
      setSelectedWeatherCode(data.daily.weathercode[0]);
      setWeatherData(data);
    } catch (error) {
      setIsErrorFetch("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };
  const retryFetch = () => {
    setIsErrorFetch(null);
    initialFetchFirst();
  };
  return (
    <GlobalContext
      value={{
        isUnitOpen,
        setIsUnitOpen,
        unitType,
        setUnitType,
        selectedDayIndex,
        setSelectedDayIndex,
        selectedDayDate,
        setSelectedDayDate,
        isSelectDayOpen,
        setIsSelectDayOpen,
        resultSuggestion,
        setResultSuggestion,
        search,
        setSearch,
        isOpenSuggest,
        setIsOpenSuggest,
        selectedLocation,
        setSelectedLocation,
        weatherData,
        selectedWeatherCode,
        setSelectedWeatherCode,
        isLoading,
        retryFetch,
        isSearchProggress,
        setIsSearchProggress,
        setIsLoading,
        setIsErrorFetch,
        setWeatherData,
        isErrorFetch,
      }}
    >
      {children}
    </GlobalContext>
  );
}
