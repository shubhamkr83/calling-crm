'use client';
import Lottie from 'lottie-react';
import anim from './lottie.json';

export default function NotFound() {
  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#333',
        flexDirection: 'column',
      }}
    >
      <div>
        <Lottie animationData={anim} loop={true} />
      </div>
      <div className="text-center">
        <h1 className="mb-4 text-6xl font-semibold text-red-500">
          धत्त तेरे की
        </h1>
        <p className="mb-4 text-lg text-white">
          कुछ फट गया है, अपने <strong>मैनेजर</strong> को बताओ
        </p>
        <div className="animate-bounce">
          <svg
            className="mx-auto h-16 w-16 text-red-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            style={{ transform: 'rotate(45deg)' }}
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
            ></path>
          </svg>
        </div>

        {/* <p className="mt-4 text-gray-600">
          Let's get you back{" "}
          <a href="/" className="text-blue-500">
            home
          </a>
          .
        </p> */}
      </div>
    </div>
  );
}
