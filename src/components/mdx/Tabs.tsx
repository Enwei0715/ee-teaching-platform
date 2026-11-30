'use client';

import { Children, isValidElement, useId, useState, ReactElement } from 'react';

interface TabsProps {
    children: React.ReactNode;
}

interface TabProps {
    label: string;
    children: React.ReactNode;
}

export function Tab({ children }: TabProps) {
    return <div>{children}</div>;
}

export function Tabs({ children }: TabsProps) {
    const [activeTab, setActiveTab] = useState(0);
    const baseId = useId();

    // MDX can pass whitespace strings or other nodes between <Tab>s; keep only real tabs
    const tabs = Children.toArray(children).filter(
        (c): c is ReactElement<TabProps> => isValidElement(c) && (c.props as TabProps).label !== undefined
    );
    if (tabs.length === 0) return <>{children}</>;
    const current = Math.min(activeTab, tabs.length - 1);

    return (
        <div className="my-6 border border-border-primary rounded-lg overflow-hidden">
            <div className="flex flex-wrap border-b border-border-primary bg-bg-secondary" role="tablist">
                {tabs.map((tab, index) => (
                    <button
                        key={index}
                        type="button"
                        role="tab"
                        id={`${baseId}-tab-${index}`}
                        aria-selected={current === index}
                        aria-controls={`${baseId}-panel`}
                        onClick={() => setActiveTab(index)}
                        className={`px-4 py-2 font-medium transition-colors ${current === index
                                ? 'bg-accent-primary text-white'
                                : 'text-text-secondary hover:bg-bg-tertiary'
                            }`}
                    >
                        {tab.props.label}
                    </button>
                ))}
            </div>
            <div className="p-4" role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${current}`}>
                {tabs[current]}
            </div>
        </div>
    );
}
