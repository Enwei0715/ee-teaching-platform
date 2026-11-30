'use client';

import { MDXRemote, MDXRemoteSerializeResult } from 'next-mdx-remote';
import { mdxComponents } from './mdx-components';

interface Props {
    source: MDXRemoteSerializeResult;
    courseId?: string;
    lessonId?: string;
}

export default function MDXContent({ source, courseId, lessonId }: Props) {
    return <MDXRemote {...source} components={mdxComponents} />;
}
