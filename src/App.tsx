import React, { useState } from 'react';
import { Plane, Search, MapPin, Clock, AlertCircle, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

interface FlightData {
  flight_date: string;
  flight_status: string;
  departure: {
    airport: string;
    timezone: string;
    iata: string;
    icao: string;
    terminal: string;
    gate: string;
    delay: number | null;
    scheduled: string;
    estimated: string;
    actual: string | null;
    estimated_runway: string | null;
    actual_runway: string | null;
  };
  arrival: {
    airport: string;
    timezone: string;
    iata: string;
    icao: string;
    terminal: string;
    gate: string;
    baggage: string;
    delay: number | null;
    scheduled: string;
    estimated: string;
    actual: string | null;
    estimated_runway: string | null;
    actual_runway: string | null;
  };
  airline: {
    name: string;
    iata: string;
    icao: string;
  };
  flight: {
    number: string;
    iata: string;
    icao: string;
  };
}

export default function App() {
  const [flightIata, setFlightIata] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flights, setFlights] = useState<FlightData[]>([]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flightIata.trim()) return;

    setLoading(true);
    setError(null);
    setFlights([]);

    try {
      const response = await fetch(`/api/flights?flight_iata=${encodeURIComponent(flightIata.trim())}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch flight data');
      }

      if (data.error) {
        throw new Error(data.error.info || data.error || 'API Error');
      }

      if (data.data && data.data.length > 0) {
        setFlights(data.data);
      } else {
        setError('No flights found for this flight number.');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'scheduled': return 'text-blue-600 bg-blue-100';
      case 'delayed': return 'text-orange-600 bg-orange-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      case 'landed': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatTime = (dateString: string | null) => {
    if (!dateString) return '--:--';
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      <header className="bg-blue-900 text-white py-6 shadow-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Plane className="w-8 h-8" />
            <h1 className="text-2xl font-bold tracking-tight">Flight Tracker</h1>
          </div>
        </div>
      </header>

      <main className="flex-grow w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Track a Flight</h2>
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                value={flightIata}
                onChange={(e) => setFlightIata(e.target.value)}
                placeholder="Enter Flight Number (e.g., AA100)"
                className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-xl leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Searching...
                </span>
              ) : (
                'Search Flights'
              )}
            </button>
          </form>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl mb-8"
          >
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-3" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </motion.div>
        )}

        <div className="space-y-6">
          {flights.map((flight, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
            >
              <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center font-bold text-lg">
                    {flight.airline.name ? flight.airline.name.charAt(0) : <Plane className="w-6 h-6" />}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {flight.airline.name} {flight.flight.iata || flight.flight.number}
                    </h3>
                    <div className="flex items-center text-sm text-slate-500 gap-2">
                      <Calendar className="w-4 h-4" />
                      {flight.flight_date}
                    </div>
                  </div>
                </div>
                <div className={`px-4 py-1.5 rounded-full text-sm font-semibold uppercase tracking-wide flex items-center gap-2 w-fit ${getStatusColor(flight.flight_status)}`}>
                  <span className="relative flex h-2 w-2">
                    {flight.flight_status === 'active' && (
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    )}
                    <span className={`relative inline-flex rounded-full h-2 w-2 ${flight.flight_status === 'active' ? 'bg-green-500' : 'bg-current'}`}></span>
                  </span>
                  {flight.flight_status}
                </div>
              </div>

              <div className="p-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                  
                  {/* Departure */}
                  <div className="flex-1 w-full text-center md:text-left">
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-1">Departure</p>
                    <h4 className="text-3xl font-bold text-slate-900 mb-2">{flight.departure.iata || '--'}</h4>
                    <p className="text-base text-slate-600 font-medium mb-4 truncate" title={flight.departure.airport}>
                      {flight.departure.airport || 'Unknown Airport'}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="bg-slate-50 rounded-lg p-3">
                        <p className="text-slate-500 mb-1 flex items-center justify-center md:justify-start gap-1"><Clock className="w-3 h-3"/> Scheduled</p>
                        <p className="font-semibold text-slate-900">{formatTime(flight.departure.scheduled)}</p>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-3">
                        <p className="text-slate-500 mb-1 flex items-center justify-center md:justify-start gap-1"><MapPin className="w-3 h-3"/> Gate</p>
                        <p className="font-semibold text-slate-900">
                          {flight.departure.terminal ? `T${flight.departure.terminal} ` : ''}
                          {flight.departure.gate || '--'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Flight Path Graphic */}
                  <div className="hidden md:flex flex-col items-center justify-center w-32 shrink-0">
                    <div className="text-xs font-medium text-slate-400 mb-2">
                      {flight.departure.delay ? <span className="text-orange-500">Delayed {flight.departure.delay}m</span> : 'On Time'}
                    </div>
                    <div className="w-full flex items-center">
                      <div className="h-0.5 w-full bg-slate-200 relative">
                        <Plane className="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 text-blue-500 fill-blue-500" />
                      </div>
                    </div>
                  </div>

                  {/* Arrival */}
                  <div className="flex-1 w-full text-center md:text-right">
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-1">Arrival</p>
                    <h4 className="text-3xl font-bold text-slate-900 mb-2">{flight.arrival.iata || '--'}</h4>
                    <p className="text-base text-slate-600 font-medium mb-4 truncate" title={flight.arrival.airport}>
                      {flight.arrival.airport || 'Unknown Airport'}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="bg-slate-50 rounded-lg p-3">
                        <p className="text-slate-500 mb-1 flex items-center justify-center md:justify-end gap-1"><Clock className="w-3 h-3"/> Estimated</p>
                        <p className="font-semibold text-slate-900">{formatTime(flight.arrival.estimated || flight.arrival.scheduled)}</p>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-3">
                        <p className="text-slate-500 mb-1 flex items-center justify-center md:justify-end gap-1"><MapPin className="w-3 h-3"/> Gate</p>
                        <p className="font-semibold text-slate-900">
                          {flight.arrival.terminal ? `T${flight.arrival.terminal} ` : ''}
                          {flight.arrival.gate || '--'}
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {flights.length === 0 && !loading && !error && (
          <div className="mt-16">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">Free Live Flight Tracker</h2>
              <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
                Welcome to the ultimate unlimited flight tracker. Whether you are picking up a loved one, tracking your own journey, or simply an aviation enthusiast, our tool provides real-time flight status updates globally.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">How to use flight tracker</h3>
                <p className="text-slate-600">
                  Simply enter the flight number (e.g., AA100 or BA213) in the search box above and hit search. Our system instantly queries global aviation databases to bring you the exact location and status.
                </p>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Live Flight Status</h3>
                <p className="text-slate-600">
                  Get up-to-the-minute information on departures, arrivals, delays, and gate changes. Our live flight tracker ensures you never miss a beat when it comes to your travel schedule.
                </p>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-4">
                  <Plane className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Free & Unlimited</h3>
                <p className="text-slate-600">
                  Enjoy completely free, unlimited flight tracking. There are no hidden fees or daily limits—track as many flights as you need, whenever you need them.
                </p>
              </div>
            </div>

            <div className="bg-blue-900 text-white rounded-2xl p-8 text-center">
              <h3 className="text-2xl font-bold mb-4">Why choose our flight tracker?</h3>
              <p className="text-blue-100 max-w-3xl mx-auto">
                Our platform leverages industry-leading data sources to provide accurate, real-time flight tracking. From commercial airlines to cargo flights, stay informed with detailed terminal and gate information, estimated runway times, and instant delay notifications. Start tracking now for a seamless travel experience.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-slate-500 text-sm">
            &copy; {new Date().getFullYear()} AirScanner. All rights reserved.
          </div>
          <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="https://www.airscanner.io/blog/" target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 transition-colors">Blog</a>
            <a href="https://www.airscanner.io/privacy/" target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 transition-colors">Privacy</a>
            <a href="https://www.airscanner.io/contact/" target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 transition-colors">Contact</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
