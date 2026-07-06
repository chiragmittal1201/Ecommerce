import React, { useState } from 'react';
import styles from './DesignSystem.module.scss';
import {
  Button,
  Input,
  Textarea,
  Select,
  Checkbox,
  Radio,
  Badge,
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Spinner,
  Skeleton,
  PageLoader,
  ButtonLoader,
  Container,
  Divider,
  Avatar,
  Breadcrumb,
  Tooltip,
  Pagination,
  EmptyState,
  Modal,
} from '../../components/ui';
import { Mail, Search, Send, Trash, Settings } from 'lucide-react';

export const DesignSystem = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [page, setPage] = useState(1);

  return (
    <Container className={styles.page}>
      <header className={styles.header}>
        <h1 className="heading-1">Design System</h1>
        <p className="body-lg text-secondary">
          A collection of reusable, generic UI components built with React 19 and SCSS Modules.
        </p>
      </header>

      <Divider />

      <main className={styles.main}>
        {/* Typography */}
        <section className={styles.section}>
          <h2 className="heading-2">Typography</h2>
          <div className={styles.grid}>
            <div>
              <h1 className="heading-1">Heading 1</h1>
              <h2 className="heading-2">Heading 2</h2>
              <h3 className="heading-3">Heading 3</h3>
              <h4 className="heading-4">Heading 4</h4>
            </div>
            <div>
              <p className="body-lg">Body Large: The quick brown fox jumps over the lazy dog.</p>
              <p className="body-md">Body Medium: The quick brown fox jumps over the lazy dog.</p>
              <p className="body-sm">Body Small: The quick brown fox jumps over the lazy dog.</p>
              <p className="caption">Caption: Used for very small supplementary text.</p>
              <span className="label">Label: Used for form inputs</span>
            </div>
          </div>
        </section>

        <Divider />

        {/* Buttons */}
        <section className={styles.section}>
          <h2 className="heading-2">Buttons</h2>
          
          <h3 className="heading-4">Variants</h3>
          <div className={styles.componentRow}>
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
          </div>

          <h3 className="heading-4 mt-4">Sizes</h3>
          <div className={styles.componentRow}>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </div>

          <h3 className="heading-4 mt-4">States & Icons</h3>
          <div className={styles.componentRow}>
            <Button disabled>Disabled</Button>
            <Button isLoading>Loading</Button>
            <Button leftIcon={<Mail size={18} />}>Email</Button>
            <Button rightIcon={<Send size={18} />}>Send</Button>
          </div>
        </section>

        <Divider />

        {/* Inputs */}
        <section className={styles.section}>
          <h2 className="heading-2">Inputs & Form Elements</h2>
          <div className={styles.grid3}>
            <Input label="Standard Input" placeholder="Enter text..." />
            <Input label="Required Input" placeholder="Enter text..." required />
            <Input label="Disabled Input" placeholder="Not allowed" disabled />
            
            <Input 
              label="With Helper Text" 
              placeholder="Enter text..." 
              helperText="This is some helpful information." 
            />
            <Input 
              label="With Error" 
              placeholder="Enter text..." 
              error="This field is required." 
            />
            <Input 
              label="Password Input" 
              type="password" 
              placeholder="Enter password..." 
            />
            
            <Input 
              label="With Start Icon" 
              startIcon={<Mail size={18} />} 
              placeholder="Email address" 
            />
            <Input 
              label="Search Input" 
              type="search" 
              placeholder="Search..." 
            />
          </div>

          <h3 className="heading-4 mt-6">Textarea</h3>
          <div className={styles.grid2}>
            <Textarea label="Message" placeholder="Type your message here..." />
            <Textarea label="With Error" error="Message cannot be empty." />
          </div>

          <h3 className="heading-4 mt-6">Select</h3>
          <div className={styles.grid3}>
            <Select label="Options">
              <option value="1">Option 1</option>
              <option value="2">Option 2</option>
              <option value="3">Option 3</option>
            </Select>
            <Select label="Disabled" disabled>
              <option>Cannot select</option>
            </Select>
          </div>
        </section>

        <Divider />

        {/* Checkbox & Radio */}
        <section className={styles.section}>
          <h2 className="heading-2">Checkbox & Radio</h2>
          <div className={styles.grid2}>
            <div className={styles.flexCol}>
              <h3 className="heading-4">Checkboxes</h3>
              <Checkbox label="Accept Terms & Conditions" />
              <Checkbox label="Subscribe to newsletter" defaultChecked />
              <Checkbox label="Disabled checked" defaultChecked disabled />
              <Checkbox label="Disabled unchecked" disabled />
              <Checkbox label="With Error" error="You must accept." />
            </div>
            
            <div className={styles.flexCol}>
              <h3 className="heading-4">Radios</h3>
              <Radio name="demo" label="Option A" />
              <Radio name="demo" label="Option B" defaultChecked />
              <Radio name="demo2" label="Disabled checked" defaultChecked disabled />
              <Radio name="demo2" label="Disabled unchecked" disabled />
            </div>
          </div>
        </section>

        <Divider />

        {/* Badges & Avatars */}
        <section className={styles.section}>
          <h2 className="heading-2">Badges & Avatars</h2>
          
          <h3 className="heading-4">Badges</h3>
          <div className={styles.componentRow}>
            <Badge variant="default">Default</Badge>
            <Badge variant="primary">Primary</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="danger">Danger</Badge>
          </div>

          <h3 className="heading-4 mt-4">Avatars</h3>
          <div className={styles.componentRow}>
            <Avatar initials="JD" size="sm" />
            <Avatar initials="JD" size="md" />
            <Avatar initials="JD" size="lg" />
            <Avatar initials="JD" size="xl" />
            <Avatar src="https://i.pravatar.cc/150?img=32" size="lg" />
            <Avatar size="lg" />
          </div>
        </section>

        <Divider />

        {/* Cards */}
        <section className={styles.section}>
          <h2 className="heading-2">Cards</h2>
          <div className={styles.grid2}>
            <Card>
              <CardHeader>
                <h3 className="heading-4" style={{ margin: 0 }}>Card Title</h3>
                <Button variant="ghost" size="sm" rightIcon={<Settings size={16} />}>Options</Button>
              </CardHeader>
              <CardBody>
                <p className="body-md text-secondary">
                  This is the card body. It contains the main content. Cards are composed of Header, Body, and Footer sub-components.
                </p>
              </CardBody>
              <CardFooter>
                <Button variant="outline" size="sm">Cancel</Button>
                <Button size="sm">Save Changes</Button>
              </CardFooter>
            </Card>

            <Card>
              <CardBody>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <Avatar src="https://i.pravatar.cc/150?img=11" size="lg" />
                  <div>
                    <h4 className="heading-4" style={{ margin: 0 }}>Jane Doe</h4>
                    <p className="body-sm">Software Engineer</p>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        </section>

        <Divider />

        {/* Tooltips & Breadcrumbs */}
        <section className={styles.section}>
          <h2 className="heading-2">Navigation & Overlays</h2>
          
          <h3 className="heading-4">Breadcrumb</h3>
          <Breadcrumb 
            items={[
              { label: 'Home', href: '#' },
              { label: 'Settings', href: '#' },
              { label: 'Profile' },
            ]} 
          />

          <h3 className="heading-4 mt-6">Tooltips</h3>
          <div className={styles.componentRow} style={{ marginTop: '2rem' }}>
            <Tooltip content="Tooltip on top" position="top">
              <Button variant="outline">Top</Button>
            </Tooltip>
            <Tooltip content="Tooltip on bottom" position="bottom">
              <Button variant="outline">Bottom</Button>
            </Tooltip>
            <Tooltip content="Tooltip on left" position="left">
              <Button variant="outline">Left</Button>
            </Tooltip>
            <Tooltip content="Tooltip on right" position="right">
              <Button variant="outline">Right</Button>
            </Tooltip>
          </div>

          <h3 className="heading-4 mt-6">Pagination</h3>
          <Pagination 
            currentPage={page} 
            totalPages={10} 
            onPageChange={setPage} 
          />
        </section>

        <Divider />

        {/* Modal */}
        <section className={styles.section}>
          <h2 className="heading-2">Modal</h2>
          <Button onClick={() => setIsModalOpen(true)}>Open Modal</Button>

          <Modal 
            isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)}
            title="Action Required"
            footer={
              <>
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button variant="danger" leftIcon={<Trash size={16} />} onClick={() => setIsModalOpen(false)}>Delete</Button>
              </>
            }
          >
            <p className="body-md">
              Are you sure you want to delete this item? This action cannot be undone.
            </p>
          </Modal>
        </section>

        <Divider />

        {/* Loaders & Empty States */}
        <section className={styles.section}>
          <h2 className="heading-2">Loaders & Empty States</h2>
          
          <h3 className="heading-4">Loaders</h3>
          <div className={styles.componentRow}>
            <Spinner size={32} />
            <ButtonLoader text="Submitting..." />
          </div>
          
          <div className={styles.grid2} style={{ marginTop: '1rem' }}>
            <div>
              <p className="label" style={{ marginBottom: '0.5rem' }}>Skeleton</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <Skeleton height="40px" />
                <Skeleton height="20px" width="80%" />
                <Skeleton height="20px" width="60%" />
              </div>
            </div>
          </div>

          <h3 className="heading-4 mt-6">Empty State</h3>
          <Card>
            <EmptyState 
              title="No projects found"
              description="Get started by creating a new project. Projects help you organize your work."
              action={<Button leftIcon={<Search size={16} />}>Create Project</Button>}
            />
          </Card>
        </section>
      </main>
    </Container>
  );
};

export default DesignSystem;
