import Link from 'next/link'

interface TagItemProps {
  tag: string
}

const TagItem = ({ tag }: TagItemProps) => (
  <Link href={`/tag/${encodeURIComponent(tag)}`}>
    <span className='block mr-1 rounded-full px-2 py-1 border leading-none text-sm dark:border-gray-600'>
      {tag}
    </span>
  </Link>
)

export default TagItem
