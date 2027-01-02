// Drawings from the Central Icon System (square, radius 0). Filled with 2px
// strokes, except beside text (the arrows, copy and console): those are the
// set's 1.5px outlines, as heavy as the letters.
// All icons: 24x24 viewBox, currentColor. Size via className.
import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

function base(props: IconProps) {
  return {
    viewBox: '0 0 24 24',
    fill: 'none',
    'aria-hidden': true,
    ...props,
  } as const
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M14 5.75L20.25 12L14 18.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M19.5 12H3.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M10 5.75L3.75 12L10 18.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M4.5 12H20.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M18.25 15.25V5.75H8.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M6 18L17.6002 6.39978"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M19.4141 9.5L12 16.9141L4.58594 9.5L6 8.08594L12 14.0859L18 8.08594L19.4141 9.5Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function ChevronUpIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M19.4141 14.5L18 15.9141L12 9.91406L6 15.9141L4.58594 14.5L12 7.08594L19.4141 14.5Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M15.9141 6L9.91406 12L15.9141 18L14.5 19.4141L7.08594 12L14.5 4.58594L15.9141 6Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M16.9141 12L9.5 19.4141L8.08594 18L14.0859 12L8.08594 6L9.5 4.58594L16.9141 12Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function SearchIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M20 20L16.1265 16.1265M16.1265 16.1265C17.4385 14.8145 18.25 13.002 18.25 11C18.25 6.99594 15.0041 3.75 11 3.75C6.99594 3.75 3.75 6.99594 3.75 11C3.75 15.0041 6.99594 18.25 11 18.25C13.002 18.25 14.8145 17.4385 16.1265 16.1265Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function CopyIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M15.25 8.75V2.75H2.75V15.25H8.75M8.75 8.75H21.25V21.25H8.75V8.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M19.7461 6.7207L10.2041 19.8926L4.23242 14.1904L5.95898 12.3828L9.85938 16.1064L17.7207 5.25488L19.7461 6.7207Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function VerifiedIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3 5.03613L12 1.94238L21 5.03613V11.9122C21 14.7189 19.8511 16.7416 18.1875 18.3166C16.6151 19.8052 14.5552 20.916 12.6319 21.9531L12 22.294L11.3681 21.9531C9.44484 20.916 7.38493 19.8053 5.8125 18.3166C4.14891 16.7416 3 14.7189 3 11.9122V5.03613ZM15.9142 9.75L14.5 8.33579L11 11.8358L9.5 10.3358L8.08579 11.75L11 14.6642L15.9142 9.75Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function StarIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M15.4052 7.31329L12.0002 0.177734L8.59533 7.31329L0.756836 8.34655L6.49098 13.7898L5.05144 21.564L12.0002 17.7926L18.9491 21.564L17.5095 13.7898L23.2437 8.34655L15.4052 7.31329Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function DownloadIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13 3V12.0858L15.5 9.58579L16.9142 11L12 15.9142L7.08579 11L8.5 9.58579L11 12.0858V3H13ZM5 14V19H19V14H21V21H3V14H5Z"
        fill="currentColor"
      />
    </svg>
  )
}

/** IconVolumeFull from the square outlined set. */
export function VolumeIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M13 20.9289V3.07104L5.74656 6.99999H1V17H5.74656L13 20.9289Z"
        fill="currentColor"
      />
      <path
        d="M18.3639 5.63687C19.9937 7.26664 20.9999 9.51527 20.9999 12.0008C20.9999 14.4864 19.9937 16.735 18.3639 18.3648L19.7781 19.779C21.7676 17.7895 22.9999 15.0381 22.9999 12.0008C22.9999 8.96354 21.7676 6.21217 19.7781 4.22266L18.3639 5.63687Z"
        fill="currentColor"
      />
      <path
        d="M15.182 8.81851C15.9974 9.63394 16.5 10.7576 16.5 12.0005C16.5 13.2434 15.9974 14.367 15.182 15.1825L16.5962 16.5967C17.7714 15.4215 18.5 13.7951 18.5 12.0005C18.5 10.2058 17.7714 8.57947 16.5962 7.4043L15.182 8.81851Z"
        fill="currentColor"
      />
    </svg>
  )
}

/** IconVolumeOff from the square outlined set. */
export function VolumeOffIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M13 3.07104V20.9289L5.74656 17H1V6.99999H5.74656L13 3.07104Z"
        fill="currentColor"
      />
      <path
        d="M20.7929 12.1212L22.9142 9.99989L21.5 8.58568L19.3787 10.707L17.2573 8.58568L15.8431 9.99989L17.9644 12.1212L15.8431 14.2425L17.2573 15.6567L19.3787 13.5354L21.5 15.6567L22.9142 14.2425L20.7929 12.1212Z"
        fill="currentColor"
      />
    </svg>
  )
}

/** IconColorPalette from the square filled set. */
export function PaletteIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M2 12C2 6.70021 6.53177 2.5 12 2.5C17.4682 2.5 22 6.70021 22 12C22 13.8745 21.4956 15.2203 20.3489 15.934C19.3012 16.5862 17.9971 16.505 16.9757 16.3722C16.6127 16.325 16.2303 16.2618 15.8716 16.2026C15.7085 16.1756 15.5503 16.1495 15.401 16.126C14.8971 16.0469 14.457 15.9912 14.0719 15.9856C13.2977 15.9743 13.04 16.156 12.8944 16.4472C12.8115 16.6132 12.7927 16.8404 12.9232 17.2271C13.0404 17.5743 13.2277 17.9133 13.444 18.3048C13.4827 18.3748 13.5223 18.4465 13.5626 18.5203C13.6825 18.7396 13.8185 18.9967 13.9142 19.2501C14.0021 19.4825 14.117 19.8626 14.0318 20.2788C13.9272 20.7897 13.576 21.1307 13.1661 21.3072C12.8121 21.4596 12.4013 21.5 12 21.5C6.53177 21.5 2 17.2998 2 12ZM10.5 9.5C11.3284 9.5 12 8.82843 12 8C12 7.17157 11.3284 6.5 10.5 6.5C9.67157 6.5 9 7.17157 9 8C9 8.82843 9.67157 9.5 10.5 9.5ZM8.75 12.25C8.75 13.0784 8.07843 13.75 7.25 13.75C6.42157 13.75 5.75 13.0784 5.75 12.25C5.75 11.4216 6.42157 10.75 7.25 10.75C8.07843 10.75 8.75 11.4216 8.75 12.25ZM15.5 11C16.3284 11 17 10.3284 17 9.5C17 8.67157 16.3284 8 15.5 8C14.6716 8 14 8.67157 14 9.5C14 10.3284 14.6716 11 15.5 11Z"
        fill="currentColor"
      />
    </svg>
  )
}

/** IconPause from the square filled set, the pair of the play mark. */
export function PauseIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 3V21H10V3H4Z" fill="currentColor" />
      <path d="M14 3V21H20V3H14Z" fill="currentColor" />
    </svg>
  )
}

/** IconUsb from the square outlined set. */
export function UsbIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M10 5.75V7.25M14 5.75V7.25M3.75 10.25H20.25V21.25H3.75V10.25ZM5.75 2.75H18.25V10.25H5.75V2.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function PlayIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5 22V2L22 12L5 22Z" fill="currentColor" />
    </svg>
  )
}

export function ConsoleIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M7.25 7.75L9 9.5L7.25 11.25M10.75 11.25H12.75M3.75 3.75H20.25V20.25H3.75V3.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function AgentsIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="6" cy="5" r="2.25" stroke="currentColor" strokeWidth="1.5" />
      <circle
        cx="18"
        cy="19"
        r="2.25"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M9 12L12 9L15 12L12 15L9 12Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M8 5H16.75C18.683 5 20.25 6.567 20.25 8.5C20.25 10.433 18.683 12 16.75 12H15"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M9 12H7.25C5.317 12 3.75 13.567 3.75 15.5C3.75 17.433 5.317 19 7.25 19H16"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  )
}

export function PluginsIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M14.5 14.5L15.0833 15.0833C18.1667 18.1667 21.25 15.5972 21.25 12C21.25 6.89137 17.1086 2.75 12 2.75C6.89137 2.75 2.75 6.89137 2.75 12C2.75 17.1086 6.89137 21.25 12 21.25C13.4768 21.25 14.8727 20.9039 16.1111 20.2885"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M13.0278 7.75L7.75 13.0278L10.558 15.8358C11.3391 16.6168 12.6054 16.6168 13.3864 15.8358L15.8358 13.3864C16.6168 12.6054 16.6168 11.3391 15.8358 10.558L13.0278 7.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M9 12L7 10" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 9L10 7" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export function DiscordIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M19.6361 5.02282C18.1907 4.35757 16.6648 3.88563 15.0973 3.61903C14.8828 4.00449 14.6888 4.40107 14.5159 4.80712C12.8463 4.5542 11.1484 4.5542 9.47881 4.80712C9.30587 4.40111 9.1118 4.00453 8.8974 3.61903C7.32897 3.88788 5.80205 4.36095 4.35518 5.0263C1.48276 9.29853 0.70409 13.4647 1.09342 17.5716C2.77558 18.821 4.6584 19.7713 6.66003 20.3809C7.11074 19.7716 7.50956 19.1251 7.85226 18.4483C7.20135 18.204 6.57311 17.9024 5.9748 17.5473C6.13227 17.4325 6.28627 17.3142 6.43508 17.1994C8.17601 18.0224 10.0761 18.4491 12 18.4491C13.9238 18.4491 15.8239 18.0224 17.5648 17.1994C17.7154 17.3229 17.8694 17.4412 18.0251 17.5473C17.4257 17.903 16.7963 18.2051 16.1442 18.4501C16.4865 19.1265 16.8853 19.7724 17.3364 20.3809C19.3398 19.7737 21.224 18.8239 22.9065 17.5734C23.3633 12.8106 22.1261 8.68274 19.6361 5.02282ZM8.34541 15.0459C7.26047 15.0459 6.36414 14.0561 6.36414 12.8384C6.36414 11.6208 7.22932 10.6223 8.34195 10.6223C9.45458 10.6223 10.344 11.6208 10.325 12.8384C10.3059 14.0561 9.45112 15.0459 8.34541 15.0459ZM15.6545 15.0459C14.5678 15.0459 13.675 14.0561 13.675 12.8384C13.675 11.6208 14.5401 10.6223 15.6545 10.6223C16.7689 10.6223 17.6514 11.6208 17.6323 12.8384C17.6133 14.0561 16.7602 15.0459 15.6545 15.0459Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function GithubIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M12 1.95068C17.525 1.95068 22 6.42568 22 11.9507C21.9995 14.0459 21.3419 16.0883 20.1198 17.7902C18.8977 19.4922 17.1727 20.768 15.1875 21.4382C14.6875 21.5382 14.5 21.2257 14.5 20.9632C14.5 20.6257 14.5125 19.5507 14.5125 18.2132C14.5125 17.2757 14.2 16.6757 13.8375 16.3632C16.0625 16.1132 18.4 15.2632 18.4 11.4257C18.4 10.3257 18.0125 9.43818 17.375 8.73818C17.475 8.48818 17.825 7.46318 17.275 6.08818C17.275 6.08818 16.4375 5.81318 14.525 7.11318C13.725 6.88818 12.875 6.77568 12.025 6.77568C11.175 6.77568 10.325 6.88818 9.525 7.11318C7.6125 5.82568 6.775 6.08818 6.775 6.08818C6.225 7.46318 6.575 8.48818 6.675 8.73818C6.0375 9.43818 5.65 10.3382 5.65 11.4257C5.65 15.2507 7.975 16.1132 10.2 16.3632C9.9125 16.6132 9.65 17.0507 9.5625 17.7007C8.9875 17.9632 7.55 18.3882 6.65 16.8757C6.4625 16.5757 5.9 15.8382 5.1125 15.8507C4.275 15.8632 4.775 16.3257 5.125 16.5132C5.55 16.7507 6.0375 17.6382 6.15 17.9257C6.35 18.4882 7 19.5632 9.5125 19.1007C9.5125 19.9382 9.525 20.7257 9.525 20.9632C9.525 21.2257 9.3375 21.5257 8.8375 21.4382C6.8458 20.7752 5.11342 19.502 3.88611 17.799C2.65881 16.096 1.9989 14.0498 2 11.9507C2 6.42568 6.475 1.95068 12 1.95068Z"
        fill="currentColor"
      />
    </svg>
  )
}

/** IconApple from the square filled set. */
export function AppleIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M15.0993 3.35783C14.3953 4.21083 13.2038 4.8472 12.256 4.8472C12.1477 4.8472 12.0394 4.83366 11.9717 4.82012C11.9581 4.76596 11.931 4.60348 11.931 4.44101C11.931 3.35783 12.4862 2.27466 13.0819 1.59768C13.8401 0.704062 15.1129 0.040619 16.1689 0C16.196 0.121857 16.2096 0.270793 16.2096 0.419729C16.2096 1.5029 15.7492 2.57253 15.0993 3.35783ZM15.844 5.07737C16.4397 5.07737 18.5925 5.13153 20.0007 7.16248C19.8788 7.25725 17.7395 8.46228 17.7395 11.1567C17.7395 14.2708 20.461 15.381 20.5423 15.4081C20.5287 15.4758 20.109 16.911 19.107 18.3868C18.2134 19.6731 17.2657 20.9729 15.844 20.9729C14.4088 20.9729 14.0432 20.1335 12.4049 20.1335C10.7937 20.1335 10.225 21 8.92523 21C7.61188 21 6.70473 19.795 5.66217 18.3327C4.44361 16.5996 3.46875 13.9188 3.46875 11.3733C3.46875 7.29787 6.12252 5.13153 8.73567 5.13153C10.1167 5.13153 11.2676 6.03868 12.1477 6.03868C12.9736 6.03868 14.2599 5.07737 15.844 5.07737Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function WindowsIcon(props: IconProps) {
  return (
    <svg {...base(props)} shapeRendering="crispEdges">
      <rect x="2.4" y="2.4" width="8.4" height="8.4" fill="currentColor" />
      <rect x="12" y="2.4" width="8.4" height="8.4" fill="currentColor" />
      <rect x="2.4" y="12" width="8.4" height="8.4" fill="currentColor" />
      <rect x="12" y="12" width="8.4" height="8.4" fill="currentColor" />
    </svg>
  )
}

/** IconX from the square filled set: the X mark, for posts quoted from there. */
export function XIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M17.5652 3.25H20.5319L14.0505 10.6628L21.6753 20.75H15.7052L11.0291 14.6322L5.67867 20.75H2.71017L9.64264 12.8212L2.32812 3.25H8.44986L12.6766 8.84192L17.5652 3.25ZM16.524 18.9731H18.1679L7.55662 4.93359H5.79256L16.524 18.9731Z"
        fill="currentColor"
      />
    </svg>
  )
}

/** IconRssFeed from the square filled set, as it comes. */
export function RssIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M21.25 8.53567C21.25 8.31511 21.25 8.09455 21.249 7.87399C21.2479 7.68796 21.2459 7.50193 21.2408 7.3159C21.23 6.91044 21.2058 6.5019 21.1339 6.10107C21.0609 5.69407 20.9412 5.31533 20.7531 4.94533C20.5681 4.58201 20.3265 4.25004 20.0383 3.96175C19.75 3.67346 19.4175 3.43193 19.0542 3.24693C18.6847 3.05885 18.3059 2.93962 17.8994 2.86614C17.4986 2.79419 17.0896 2.77004 16.6841 2.75925C16.4981 2.75411 16.312 2.75206 16.126 2.75103C15.905 2.75 15.6841 2.75 15.4631 2.75H8.5369C8.31593 2.75 8.09496 2.75 7.87399 2.75103C7.68796 2.75206 7.50193 2.75411 7.3159 2.75925C6.91044 2.77056 6.50139 2.79419 6.10056 2.86665C5.69356 2.93962 5.31533 3.05936 4.94585 3.24744C4.58253 3.43244 4.25004 3.67397 3.96175 3.96226C3.67346 4.25056 3.43193 4.58253 3.24693 4.94585C3.05885 5.31585 2.93911 5.69458 2.86614 6.10158C2.79419 6.50242 2.77004 6.91147 2.75925 7.31642C2.75411 7.50244 2.75206 7.68847 2.75103 7.8745C2.75 8.09496 2.75 8.31593 2.75 8.5369V15.4626C2.75 15.6836 2.75 15.9045 2.75103 16.1255C2.75206 16.3115 2.75411 16.4976 2.75925 16.6836C2.77004 17.089 2.79419 17.4976 2.86614 17.8984C2.93911 18.3054 3.05885 18.6842 3.24693 19.0542C3.43193 19.4175 3.67346 19.7494 3.96175 20.0377C4.25004 20.326 4.58253 20.5676 4.94585 20.7526C5.31533 20.9406 5.69407 21.0599 6.10056 21.1333C6.50139 21.2053 6.91044 21.2294 7.3159 21.2402C7.50193 21.2454 7.68796 21.2474 7.87399 21.2485C8.05073 21.2497 8.22748 21.2496 8.40422 21.2495L15.4626 21.2495C15.6836 21.2495 15.9045 21.2495 16.1255 21.2485C16.3115 21.2474 16.4976 21.2454 16.6836 21.2402C17.089 21.2294 17.4981 21.2053 17.8989 21.1333C18.3059 21.0604 18.6842 20.9406 19.0536 20.7526C19.417 20.5676 19.7494 20.326 20.0377 20.0377C20.326 19.7494 20.5676 19.4175 20.7526 19.0542C20.9406 18.6842 21.0604 18.3054 21.1333 17.8984C21.2053 17.4976 21.2294 17.0885 21.2402 16.6836C21.2454 16.4976 21.2474 16.3115 21.2485 16.1255C21.2497 15.9488 21.2496 15.772 21.2495 15.5953L21.25 8.53567ZM7.61831 17.8418C8.42492 17.8418 9.0788 17.1879 9.0788 16.3813C9.0788 15.5747 8.42492 14.9208 7.61831 14.9208C6.8117 14.9208 6.15782 15.5747 6.15782 16.3813C6.15782 17.1879 6.8117 17.8418 7.61831 17.8418ZM11.9998 17.8418C11.9998 14.6153 9.38425 11.9998 6.15782 11.9998V10.0525C10.4597 10.0525 13.9471 13.5398 13.9471 17.8418H11.9998ZM6.15782 8.10514C11.5352 8.10514 15.8944 12.4644 15.8944 17.8418H17.8418C17.8418 11.3889 12.6107 6.15782 6.15782 6.15782V8.10514Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function CalendarIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M3.75 3.75H20.25V7.75V20.25H3.75V7.75V3.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M3.75 7.75H20.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M8.25 11.75H7.75V12.25H8.25V11.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M8.25 15.75H7.75V16.25H8.25V15.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M12.25 11.75H11.75V12.25H12.25V11.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M12.25 15.75H11.75V16.25H12.25V15.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M16.25 11.75H15.75V12.25H16.25V11.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function BrushIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M19.25 13.75V2.75H11.5L10 4.75L8.5 2.75H4.75V13.75H9.75L9.42705 18.7557C9.33117 20.2419 10.5107 21.5 12 21.5C13.4893 21.5 14.6688 20.2419 14.5729 18.7557L14.25 13.75H19.25Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M4.75 10.25H19.25" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export function StoreIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M3.75 10.5V20.25H10V15.25H14V20.25H20.25V10.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M14.6173 3.75H9.49961L9.20073 8.23319C9.09189 9.86584 10.3868 11.25 12.0231 11.25C13.6419 11.25 14.9305 9.89404 14.8481 8.27736L14.6173 3.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M9.49958 3.75H3.74958L3.20245 7.85351C2.96265 9.65196 4.37099 11.25 6.18536 11.25C7.76475 11.25 9.08122 10.0255 9.18628 8.44956L9.49958 3.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M20.1734 3.75H14.6182L14.8568 8.43099C14.9373 10.0106 16.2415 11.25 17.8232 11.25C19.6315 11.25 21.0203 9.64764 20.7632 7.85761L20.1734 3.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  )
}

/** IconCalendar1 from the square filled set. */
export function CalendarFilledIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M9 2V4H15V2H17V4H21V9H3V4H7V2H9Z" fill="currentColor" />
      <path d="M3 11V21H21V11H3Z" fill="currentColor" />
    </svg>
  )
}

/** IconPencilSparkle from the square filled set. */
export function PencilSparkleIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.0014 11.6897L19.5342 2.47351L22.5265 5.46581L13.3103 15.9986C12.7671 13.8907 11.1093 12.2329 9.0014 11.6897Z"
        fill="currentColor"
      />
      <path
        d="M7.5 13C5.01472 13 3 15.0147 3 17.5V22H7.5C9.98528 22 12 19.9853 12 17.5C12 17.3896 11.996 17.2801 11.9882 17.1715C11.8273 14.9476 10.0524 13.1727 7.82852 13.0118C7.71991 13.004 7.61036 13 7.5 13Z"
        fill="currentColor"
      />
      <path
        d="M4.33333 7.33333L5.5 5L6.66667 7.33333L9 8.5L6.66667 9.66667L5.5 12L4.33333 9.66667L2 8.5L4.33333 7.33333Z"
        fill="currentColor"
      />
      <path
        d="M8.66667 3.66667L9.5 2L10.3333 3.66667L12 4.5L10.3333 5.33333L9.5 7L8.66667 5.33333L7 4.5L8.66667 3.66667Z"
        fill="currentColor"
      />
    </svg>
  )
}

/** IconFashion from the square filled set. */
export function FashionIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M9.64338 3.53004L9.38601 2.69141L0.820312 6.8698L2.85636 11.5996L5.00139 10.6181V21.0001H19.0014V10.6181L21.1464 11.5996L23.1825 6.8698L14.6168 2.69141L14.3594 3.53004C13.953 4.85441 12.9516 5.44842 12.0014 5.44842C11.0512 5.44842 10.0498 4.85441 9.64338 3.53004Z"
        fill="currentColor"
      />
    </svg>
  )
}

/** IconBank from the square filled set. */
export function BankIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 1.38184L2 6.38184V9.99987H4V16H3.27995L1.61328 21H22.3881L20.7215 16H20V9.99987H22V6.38184L12 1.38184ZM18 9.99987H16V16H18V9.99987ZM14 16V9.99987H10V16H14ZM8 16V9.99987H6V16H8Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function LightModeIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle
        cx="12"
        cy="12"
        r="9.25"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M12 8C14.2091 8 16 9.79086 16 12C16 14.2091 14.2091 16 12 16V21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3V8ZM12 8C9.79086 8 8 9.79086 8 12C8 14.2091 9.79086 16 12 16V8Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function DarkModeIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M12 8C9.79086 8 8 9.79086 8 12C8 14.2091 9.79086 16 12 16V21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3V8ZM12 8C14.2091 8 16 9.79086 16 12C16 14.2091 14.2091 16 12 16V8Z"
        fill="currentColor"
      />
      <circle
        cx="12"
        cy="12"
        r="9.25"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  )
}

export function DisplayIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="9" y="17" width="6" height="4" fill="currentColor" />
      <rect x="2" y="3" width="20" height="13" fill="currentColor" />
    </svg>
  )
}

export function CrossIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M18.9141 6.5L13.4141 12L18.9141 17.5L17.5 18.9141L12 13.4141L6.5 18.9141L5.08594 17.5L10.5859 12L5.08594 6.5L6.5 5.08594L12 10.5859L17.5 5.08594L18.9141 6.5Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function HeartIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M12 5.57193C18.3331 -0.86765 29.1898 11.0916 12 20.75C-5.18982 11.0916 5.66687 -0.867651 12 5.57193Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M11.9702 9.125V8M11.9702 15.875V17M13.875 10.625C13.1131 9.125 10.0655 9.16425 10.0655 10.8333C10.0655 13.0057 13.875 11.9846 13.875 14.1094C13.875 15.7931 10.6369 15.875 9.875 14.375"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  )
}

export function MapPinIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M14.75 10C14.75 11.5188 13.5188 12.75 12 12.75C10.4812 12.75 9.25 11.5188 9.25 10C9.25 8.48122 10.4812 7.25 12 7.25C13.5188 7.25 14.75 8.48122 14.75 10Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M19.25 10C19.25 16.0755 12 21.3929 12 21.3929C12 21.3929 4.75 16.0755 4.75 10C4.75 5.99594 7.99594 2.75 12 2.75C16.0041 2.75 19.25 5.99594 19.25 10Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  )
}

export function PageIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M4.75 2.75H19.25V21.25H4.75V2.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M8.75 6.75H15.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M8.75 10.75H15.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M8.75 14.75H11.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function ShieldIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M12 14.75V9M12 2.75L20.25 5.5V11.9123C20.25 16.8848 16 19.25 12 21.4079C8 19.25 3.75 16.8848 3.75 11.9123V5.5L12 2.75ZM13.5 10.25C13.5 11.0784 12.8284 11.75 12 11.75C11.1716 11.75 10.5 11.0784 10.5 10.25C10.5 9.42157 11.1716 8.75 12 8.75C12.8284 8.75 13.5 9.42157 13.5 10.25Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function MoneyHandIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle
        cx="14"
        cy="6.75"
        r="2.75"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M12.5317 4.42438C12.113 3.44013 11.1371 2.75 10 2.75C8.48122 2.75 7.25 3.98122 7.25 5.5C7.25 7.01878 8.48122 8.25 10 8.25C10.5399 8.25 11.0435 8.09441 11.4683 7.82562"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M3.75 20.2499H4.78125C4.78125 20.2499 8.49035 21.5047 10.9688 21.2468C13.6138 20.9716 17.902 18.4298 19.5626 17.3902C19.9965 17.1185 20.25 16.6424 20.25 16.1306C20.25 15.099 19.249 14.3638 18.2647 14.6724L11 16.9499"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
      <path
        d="M3.75 14.4375L7.01474 13.2689C7.96969 12.9271 8.98752 12.7968 9.99777 12.8872L14.1456 13.2584C14.4589 13.2865 14.6688 13.5933 14.5814 13.8954L14.5673 13.944C14.1977 15.2216 13.2173 16.232 11.9514 16.6398L11 16.9463"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function SunIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M12.7482 1.01758H11.2482V4.04083H12.7482V1.01758Z"
        fill="currentColor"
      />
      <path
        d="M3.70209 19.2357L4.76275 20.2964L6.90051 18.1586L5.83985 17.098L3.70209 19.2357Z"
        fill="currentColor"
      />
      <path
        d="M12.7482 19.9594V22.9827H11.2482V19.9594H12.7482Z"
        fill="currentColor"
      />
      <path
        d="M17.0956 5.84179L18.1562 6.90245L20.294 4.76468L19.2334 3.70402L17.0956 5.84179Z"
        fill="currentColor"
      />
      <path
        d="M19.957 11.2501H22.9803V12.7501H19.957V11.2501Z"
        fill="currentColor"
      />
      <path
        d="M18.1562 17.0979L17.0956 18.1586L19.2334 20.2963L20.294 19.2357L18.1562 17.0979Z"
        fill="currentColor"
      />
      <path
        d="M1.01562 11.2501H4.03888V12.7501H1.01562V11.2501Z"
        fill="currentColor"
      />
      <path
        d="M4.76267 3.70396L3.70201 4.76462L5.83977 6.90239L6.90043 5.84173L4.76267 3.70396Z"
        fill="currentColor"
      />
      <path
        d="M7.7554 7.75736C10.0985 5.41421 13.8975 5.41421 16.2407 7.75736C18.5838 10.1005 18.5838 13.8995 16.2407 16.2426C13.8975 18.5858 10.0985 18.5858 7.7554 16.2426C5.41226 13.8995 5.41226 10.1005 7.7554 7.75736Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function MoonIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M22.0333 11.7226C20.8934 12.5273 19.5024 13 18.001 13C14.135 13 11.001 9.86598 11.001 5.99999C11.001 4.49859 11.4737 3.1076 12.2783 1.9677C12.1868 1.96523 12.095 1.96399 12.0029 1.96399C6.46119 1.96399 1.96875 6.45643 1.96875 11.9981C1.96875 17.5398 6.46119 22.0323 12.0029 22.0323C17.5446 22.0323 22.037 17.5398 22.037 11.9981C22.037 11.906 22.0358 11.8141 22.0333 11.7226Z"
        fill="currentColor"
      />
    </svg>
  )
}

/** How long the bars take to fold into a cross, or back. The header waits
 *  this long after the sheet closes before handing the icon back to the
 *  blended ghost, so the fold is seen through. */
export const MENU_BARS_FOLD_MS = 260

export function MenuBarsIcon({
  open = false,
  ...props
}: IconProps & { open?: boolean }) {
  const bar = (y: number, folded: string) => ({
    transformOrigin: `12px ${y}px`,
    transform: open ? folded : 'none',
    transition: `transform ${MENU_BARS_FOLD_MS}ms cubic-bezier(0.2, 0, 0, 1), opacity 140ms ease-out`,
  })
  return (
    <svg {...base(props)}>
      <line
        x1="2"
        y1="6"
        x2="22"
        y2="6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="butt"
        style={bar(6, 'translateY(6px) rotate(45deg) scaleX(0.88)')}
      />
      <line
        x1="2"
        y1="12"
        x2="22"
        y2="12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="butt"
        style={{ ...bar(12, 'scaleX(0)'), opacity: open ? 0 : 1 }}
      />
      <line
        x1="2"
        y1="18"
        x2="22"
        y2="18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="butt"
        style={bar(18, 'translateY(-6px) rotate(-45deg) scaleX(0.88)')}
      />
    </svg>
  )
}
